// Carpet wash bookings: validation, creation, tracking and staff updates. Every function takes the
// database, so the tests can run against an in-memory one. Callers check who is allowed to do what.
import type { DatabaseSync } from 'node:sqlite'
import { z } from 'zod'
import { transaction } from './db'
import { MoneyHeld, jobPayments } from './payments'
import { estimateCents, type CarpetRates, type Handover } from './pricing'
import { bookingReference, normaliseKenyanPhone, randomToken, sha256 } from './tokens'

export const STATUSES = ['received', 'confirmed', 'collected', 'washing', 'ready', 'completed', 'cancelled'] as const
export type BookingStatus = (typeof STATUSES)[number]
export const SLOTS = ['morning', 'afternoon', 'evening'] as const
export const MAX_ITEMS = 10

// ---------- settings (prices) ----------------------------------------------------------------------

const RATE_KEYS = { rateCentsPerSqft: 'carpet.rate_cents_per_sqft', minChargeCents: 'carpet.min_charge_cents', pickupFeeCents: 'carpet.pickup_fee_cents' } as const

export function getCarpetRates(db: DatabaseSync): CarpetRates {
  const rows = db.prepare("SELECT key, value FROM settings WHERE key LIKE 'carpet.%'").all() as { key: string; value: string }[]
  const map = new Map(rows.map(r => [r.key, Number(r.value)]))
  const rate = map.get(RATE_KEYS.rateCentsPerSqft)
  return {
    rateCentsPerSqft: rate && rate > 0 ? rate : null,
    minChargeCents: map.get(RATE_KEYS.minChargeCents) ?? 0,
    pickupFeeCents: map.get(RATE_KEYS.pickupFeeCents) ?? 0
  }
}

const centsField = z.number().int().min(0).max(10_000_000)
export const ratesSchema = z.strictObject({
  rateCentsPerSqft: centsField.nullable(),
  minChargeCents: centsField,
  pickupFeeCents: centsField
})

export function setCarpetRates(db: DatabaseSync, rates: z.infer<typeof ratesSchema>, staffId: number) {
  const now = Date.now()
  const upsert = db.prepare('INSERT INTO settings (key, value, updated_at, updated_by) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by')
  transaction(db, () => {
    upsert.run(RATE_KEYS.rateCentsPerSqft, String(rates.rateCentsPerSqft ?? 0), now, staffId)
    upsert.run(RATE_KEYS.minChargeCents, String(rates.minChargeCents), now, staffId)
    upsert.run(RATE_KEYS.pickupFeeCents, String(rates.pickupFeeCents), now, staffId)
  })
}

// ---------- the public booking form --------------------------------------------------------------

export const text = (max: number) => z.string().trim().max(max).transform(s => s.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, ''))
// Feet, with one decimal place (0.5 to 40). Converted to integer tenths straight away.
const feet = z.number().min(0.5).max(40).multipleOf(0.1).transform(f => Math.round(f * 10))

/** Today's date in Nairobi, as YYYY-MM-DD. */
export const nairobiToday = (now = new Date()) => new Date(now.getTime() + 3 * 3600_000).toISOString().slice(0, 10)

export const bookingInputSchema = z
  .strictObject({
    name: text(80).pipe(z.string().min(2)),
    phone: z.string().max(20),
    handover: z.enum(['pickup', 'dropoff']),
    location: text(160),
    preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    preferredSlot: z.enum(SLOTS),
    // A person with no tape measure can ask for a quote instead: no sizes, no guessed price.
    quoteOnly: z.boolean().optional(),
    items: z.array(z.strictObject({ length: feet, width: feet, label: text(40).optional() })).max(MAX_ITEMS),
    notes: text(500).optional(),
    source: z.string().regex(/^[a-z0-9-]{1,24}$/).optional(),
    // Bots fill in every field; people never see this one.
    website: z.string().max(0).optional()
  })
  .superRefine((v, ctx) => {
    if (!normaliseKenyanPhone(v.phone)) ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Enter a Kenyan mobile number, such as 0712 345 678.' })
    if (!v.quoteOnly && v.items.length < 1) ctx.addIssue({ code: 'custom', path: ['items'], message: 'Add the size of at least one carpet, or ask for a quote.' })
    if (v.handover === 'pickup' && v.location.length < 2) ctx.addIssue({ code: 'custom', path: ['location'], message: 'Tell us where to collect the carpets (house or block number).' })
    const today = nairobiToday()
    const latest = nairobiToday(new Date(Date.now() + 30 * 86400_000))
    if (v.preferredDate < today || v.preferredDate > latest) ctx.addIssue({ code: 'custom', path: ['preferredDate'], message: 'Choose a day within the next 30 days.' })
  })

export type BookingInput = z.infer<typeof bookingInputSchema>

export function createBooking(db: DatabaseSync, input: BookingInput, token = randomToken()) {
  const rates = getCarpetRates(db)
  const quoteOnly = input.quoteOnly === true
  // Quote-only requests carry no sizes and no estimate; staff measure and set the price.
  const items = quoteOnly ? [] : input.items.map(i => ({ lengthDft: i.length, widthDft: i.width, label: i.label ?? '' }))
  const estimate = quoteOnly ? null : estimateCents(items, rates, input.handover as Handover)
  const now = Date.now()

  return transaction(db, () => {
    // References are random; on the rare clash, draw again.
    let reference = bookingReference()
    while (db.prepare('SELECT 1 FROM bookings WHERE reference = ?').get(reference)) reference = bookingReference()
    const result = db
      .prepare(
        `INSERT INTO bookings (reference, track_hash, service, status, customer_name, phone, handover, location, preferred_date, preferred_slot, notes, source,
           estimate_cents, rate_cents_per_sqft, pickup_fee_cents, min_charge_cents, quote_only, created_at, updated_at)
         VALUES (?, ?, 'carpet', 'received', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        reference, sha256(token), input.name, normaliseKenyanPhone(input.phone)!, input.handover, input.location, input.preferredDate, input.preferredSlot,
        input.notes ?? '', input.source ?? '', estimate, rates.rateCentsPerSqft, rates.pickupFeeCents, rates.minChargeCents, quoteOnly ? 1 : 0, now, now
      )
    const id = Number(result.lastInsertRowid)
    const addItem = db.prepare('INSERT INTO booking_items (booking_id, position, length_dft, width_dft, label) VALUES (?, ?, ?, ?, ?)')
    items.forEach((item, position) => addItem.run(id, position, item.lengthDft, item.widthDft, item.label))
    db.prepare("INSERT INTO booking_events (booking_id, kind, status, created_at) VALUES (?, 'created', 'received', ?)").run(id, now)
    return { id, reference, token, estimateCents: estimate }
  })
}

// ---------- reading ---------------------------------------------------------------------------------

interface BookingRow {
  id: number; reference: string; status: BookingStatus; customer_name: string; phone: string; handover: Handover; location: string
  preferred_date: string; preferred_slot: string; notes: string; source: string; estimate_cents: number | null; final_price_cents: number | null
  paid_cents: number; quote_only: number; created_at: number; updated_at: number
}

const BOOKING_COLUMNS = 'id, reference, status, customer_name, phone, handover, location, preferred_date, preferred_slot, notes, source, estimate_cents, final_price_cents, paid_cents, quote_only, created_at, updated_at'

function items(db: DatabaseSync, id: number) {
  return (db.prepare('SELECT length_dft, width_dft, label FROM booking_items WHERE booking_id = ? ORDER BY position').all(id) as { length_dft: number; width_dft: number; label: string }[])
    .map(i => ({ lengthFt: i.length_dft / 10, widthFt: i.width_dft / 10, label: i.label }))
}

function events(db: DatabaseSync, id: number, withStaff: boolean) {
  const rows = db
    .prepare('SELECT e.kind, e.status, e.price_cents, e.note, e.created_at, s.username FROM booking_events e LEFT JOIN staff s ON s.id = e.staff_id WHERE e.booking_id = ? ORDER BY e.id')
    .all(id) as { kind: string; status: string | null; price_cents: number | null; note: string; created_at: number; username: string | null }[]
  return rows.map(r => ({ kind: r.kind, status: r.status, priceCents: r.price_cents, at: r.created_at, ...(withStaff ? { note: r.note, by: r.username } : {}) }))
}

/** What a customer sees on their tracking page: no internal notes, no staff names. */
export function bookingForCustomer(db: DatabaseSync, token: string) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null
  const b = db.prepare(`SELECT ${BOOKING_COLUMNS} FROM bookings WHERE track_hash = ?`).get(sha256(token)) as BookingRow | undefined
  if (!b) return null
  return {
    reference: b.reference, status: b.status, firstName: b.customer_name.split(' ')[0], handover: b.handover,
    preferredDate: b.preferred_date, preferredSlot: b.preferred_slot, estimateCents: b.estimate_cents, finalPriceCents: b.final_price_cents, paidCents: Math.max(0, b.paid_cents), quoteOnly: b.quote_only === 1,
    items: items(db, b.id), events: events(db, b.id, false).filter(e => e.kind !== 'note'), createdAt: b.created_at
  }
}

/** A customer who lost the link: the reference and the phone number together find it again. */
export function findBookingIdByReference(db: DatabaseSync, reference: string, phone: string) {
  const normalised = normaliseKenyanPhone(phone)
  if (!normalised || !/^CW-[2-9A-HJKMNP-Z]{6}$/i.test(reference.trim())) return null
  const row = db.prepare('SELECT id FROM bookings WHERE reference = ? AND phone = ?').get(reference.trim().toUpperCase(), normalised) as { id: number } | undefined
  return row?.id ?? null
}

/** Issues a fresh tracking link (the old one stops working), for the reference + phone lookup. */
export function reissueTrackingToken(db: DatabaseSync, id: number) {
  const token = randomToken()
  db.prepare('UPDATE bookings SET track_hash = ? WHERE id = ?').run(sha256(token), id)
  return token
}

// ---------- staff -----------------------------------------------------------------------------------

export const listQuerySchema = z.strictObject({
  status: z.enum(STATUSES).optional(),
  q: z.string().trim().max(40).optional()
})

export function listBookings(db: DatabaseSync, query: z.infer<typeof listQuerySchema>) {
  const where: string[] = []
  const params: (string | number)[] = []
  if (query.status) { where.push('status = ?'); params.push(query.status) }
  if (query.q) {
    const phone = normaliseKenyanPhone(query.q)
    where.push("(reference LIKE ? ESCAPE '\\' OR customer_name LIKE ? ESCAPE '\\' OR phone = ?)")
    const like = `%${query.q.replace(/[%_\\]/g, m => `\\${m}`)}%`
    params.push(like, like, phone ?? '')
  }
  const sql = `SELECT ${BOOKING_COLUMNS} FROM bookings ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at DESC LIMIT 200`
  const rows = db.prepare(sql).all(...params) as unknown as BookingRow[]
  const counts = Object.fromEntries((db.prepare('SELECT status, COUNT(*) AS n FROM bookings GROUP BY status').all() as { status: string; n: number }[]).map(r => [r.status, r.n]))
  return { bookings: rows.map(toStaffView), counts }
}

const toStaffView = (b: BookingRow) => ({
  id: b.id, reference: b.reference, status: b.status, customerName: b.customer_name, phone: b.phone, handover: b.handover, location: b.location,
  preferredDate: b.preferred_date, preferredSlot: b.preferred_slot, notes: b.notes, source: b.source,
  estimateCents: b.estimate_cents, finalPriceCents: b.final_price_cents, paidCents: b.paid_cents, quoteOnly: b.quote_only === 1, createdAt: b.created_at, updatedAt: b.updated_at
})

export function bookingForStaff(db: DatabaseSync, id: number) {
  const b = db.prepare(`SELECT ${BOOKING_COLUMNS} FROM bookings WHERE id = ?`).get(id) as BookingRow | undefined
  if (!b) return null
  return { ...toStaffView(b), items: items(db, b.id), events: events(db, b.id, true), payments: jobPayments(db, { kind: 'carpet', id: b.id }) }
}

export const updateSchema = z
  .strictObject({
    status: z.enum(STATUSES).optional(),
    finalPriceCents: z.number().int().min(0).max(100_000_000).optional(),
    note: text(500).optional()
  })
  .refine(v => v.status !== undefined || v.finalPriceCents !== undefined || (v.note && v.note.length > 0), 'Nothing to change')

/** Staff changes. Each one is recorded in booking_events with who made it. */
export function updateBooking(db: DatabaseSync, id: number, change: z.infer<typeof updateSchema>, staffId: number) {
  return transaction(db, () => {
    const current = db.prepare('SELECT status, final_price_cents, paid_cents FROM bookings WHERE id = ?').get(id) as { status: BookingStatus; final_price_cents: number | null; paid_cents: number } | undefined
    if (!current) return null
    // Refund first: a booking holding money is never cancelled.
    if (change.status === 'cancelled' && current.status !== 'cancelled' && current.paid_cents !== 0) throw new MoneyHeld()
    const now = Date.now()
    const addEvent = db.prepare('INSERT INTO booking_events (booking_id, kind, status, price_cents, note, staff_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    const note = change.note ?? ''
    let noted = false
    if (change.status && change.status !== current.status) {
      db.prepare('UPDATE bookings SET status = ?, updated_at = ? WHERE id = ?').run(change.status, now, id)
      addEvent.run(id, 'status', change.status, null, note, staffId, now)
      noted = true
    }
    if (change.finalPriceCents !== undefined && change.finalPriceCents !== current.final_price_cents) {
      db.prepare('UPDATE bookings SET final_price_cents = ?, updated_at = ? WHERE id = ?').run(change.finalPriceCents, now, id)
      addEvent.run(id, 'price', null, change.finalPriceCents, noted ? '' : note, staffId, now)
      noted = true
    }
    if (!noted && note) addEvent.run(id, 'note', null, null, note, staffId, now)
    return bookingForStaff(db, id)
  })
}
