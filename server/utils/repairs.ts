// Device repairs: the booking form, tracking, the quote the customer approves or declines, and staff
// updates. Every function takes the database, so the tests can run against an in-memory one. Callers
// check who is allowed to do what.
import type { DatabaseSync } from 'node:sqlite'
import { z } from 'zod'
import { transaction } from './db'
import { MoneyHeld, jobPayments } from './payments'
import { SLOTS, nairobiToday, text } from './bookings'
import { bookingReference, normaliseKenyanPhone, randomToken, sha256 } from './tokens'

export const REPAIR_STATUSES = ['received', 'checked_in', 'diagnosing', 'quoted', 'repairing', 'ready', 'collected', 'cancelled'] as const
export type RepairStatus = (typeof REPAIR_STATUSES)[number]
export const DEVICE_TYPES = ['phone', 'tablet', 'laptop', 'other'] as const
export const PROBLEMS = ['screen', 'battery', 'charging', 'water', 'software', 'sound', 'camera', 'other'] as const
export type QuoteResponse = 'approved' | 'declined'

// ---------- the public booking form --------------------------------------------------------------

export const repairInputSchema = z
  .strictObject({
    name: text(80).pipe(z.string().min(2)),
    phone: z.string().max(20),
    deviceType: z.enum(DEVICE_TYPES),
    brand: text(40).pipe(z.string().min(1)),
    model: text(60).optional(),
    problem: z.enum(PROBLEMS),
    description: text(500).optional(),
    preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    preferredSlot: z.enum(SLOTS),
    source: z.string().regex(/^[a-z0-9-]{1,24}$/).optional(),
    // Bots fill in every field; people never see this one.
    website: z.string().max(0).optional()
  })
  .superRefine((v, ctx) => {
    if (!normaliseKenyanPhone(v.phone)) ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Enter a Kenyan mobile number, such as 0712 345 678.' })
    const today = nairobiToday()
    const latest = nairobiToday(new Date(Date.now() + 30 * 86400_000))
    if (v.preferredDate < today || v.preferredDate > latest) ctx.addIssue({ code: 'custom', path: ['preferredDate'], message: 'Choose a day within the next 30 days.' })
  })

export type RepairInput = z.infer<typeof repairInputSchema>

export function createRepair(db: DatabaseSync, input: RepairInput) {
  const token = randomToken()
  const now = Date.now()
  return transaction(db, () => {
    let reference = bookingReference('RP')
    while (db.prepare('SELECT 1 FROM repairs WHERE reference = ?').get(reference)) reference = bookingReference('RP')
    const result = db
      .prepare(
        `INSERT INTO repairs (reference, track_hash, status, customer_name, phone, device_type, brand, model, problem, description, preferred_date, preferred_slot, source, created_at, updated_at)
         VALUES (?, ?, 'received', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        reference, sha256(token), input.name, normaliseKenyanPhone(input.phone)!, input.deviceType, input.brand, input.model ?? '', input.problem,
        input.description ?? '', input.preferredDate, input.preferredSlot, input.source ?? '', now, now
      )
    const id = Number(result.lastInsertRowid)
    db.prepare("INSERT INTO repair_events (repair_id, kind, status, created_at) VALUES (?, 'created', 'received', ?)").run(id, now)
    return { id, reference, token }
  })
}

// ---------- reading ---------------------------------------------------------------------------------

interface RepairRow {
  id: number; reference: string; status: RepairStatus; customer_name: string; phone: string; device_type: string; brand: string; model: string
  problem: string; description: string; preferred_date: string; preferred_slot: string; source: string; quote_cents: number | null; quote_text: string
  quote_response: QuoteResponse | null; final_price_cents: number | null; paid_cents: number; created_at: number; updated_at: number
}

const COLUMNS = `id, reference, status, customer_name, phone, device_type, brand, model, problem, description, preferred_date, preferred_slot, source,
  quote_cents, quote_text, quote_response, final_price_cents, paid_cents, created_at, updated_at`

function events(db: DatabaseSync, id: number, forStaff: boolean) {
  const rows = db
    .prepare('SELECT e.kind, e.status, e.price_cents, e.note, e.staff_id, e.created_at, s.username FROM repair_events e LEFT JOIN staff s ON s.id = e.staff_id WHERE e.repair_id = ? ORDER BY e.id')
    .all(id) as { kind: string; status: string | null; price_cents: number | null; note: string; staff_id: number | null; created_at: number; username: string | null }[]
  return rows
    .filter(r => forStaff || r.kind !== 'note')
    .map(r => ({ kind: r.kind, status: r.status, priceCents: r.price_cents, at: r.created_at, ...(forStaff ? { note: r.note, by: r.username } : {}) }))
}

const device = (r: RepairRow) => ({ deviceType: r.device_type, brand: r.brand, model: r.model, problem: r.problem })

/** What a customer sees on their tracking page: no staff notes, no staff names, no phone number. */
export function repairForCustomer(db: DatabaseSync, token: string) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null
  const r = db.prepare(`SELECT ${COLUMNS} FROM repairs WHERE track_hash = ?`).get(sha256(token)) as RepairRow | undefined
  if (!r) return null
  return {
    reference: r.reference, status: r.status, firstName: r.customer_name.split(' ')[0], ...device(r),
    preferredDate: r.preferred_date, preferredSlot: r.preferred_slot,
    quoteCents: r.quote_cents, quoteText: r.quote_text, quoteResponse: r.quote_response, finalPriceCents: r.final_price_cents, paidCents: Math.max(0, r.paid_cents),
    events: events(db, r.id, false), createdAt: r.created_at
  }
}

/**
 * The customer approves or declines the quote from their tracking page. Only while a quote is waiting
 * for an answer: an answered quote cannot be changed from the page (they can still call the shop).
 */
export function respondToQuote(db: DatabaseSync, token: string, decision: QuoteResponse) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return { error: 'not_found' as const }
  return transaction(db, () => {
    const r = db.prepare('SELECT id, status, quote_cents, quote_response FROM repairs WHERE track_hash = ?').get(sha256(token)) as
      | { id: number; status: RepairStatus; quote_cents: number | null; quote_response: QuoteResponse | null }
      | undefined
    if (!r) return { error: 'not_found' as const }
    if (r.status !== 'quoted' || r.quote_cents === null || r.quote_response !== null) return { error: 'not_waiting' as const }
    const now = Date.now()
    db.prepare('UPDATE repairs SET quote_response = ?, updated_at = ? WHERE id = ?').run(decision, now, r.id)
    db.prepare('INSERT INTO repair_events (repair_id, kind, price_cents, created_at) VALUES (?, ?, ?, ?)').run(r.id, decision, r.quote_cents, now)
    return { id: r.id, repair: repairForCustomer(db, token)! }
  })
}

/** A customer who lost the link: the reference and the phone number together find it again. */
export function findRepairIdByReference(db: DatabaseSync, reference: string, phone: string) {
  const normalised = normaliseKenyanPhone(phone)
  if (!normalised || !/^RP-[2-9A-HJKMNP-Z]{6}$/i.test(reference.trim())) return null
  const row = db.prepare('SELECT id FROM repairs WHERE reference = ? AND phone = ?').get(reference.trim().toUpperCase(), normalised) as { id: number } | undefined
  return row?.id ?? null
}

/** Issues a fresh tracking link (the old one stops working). */
export function reissueRepairToken(db: DatabaseSync, id: number) {
  const token = randomToken()
  db.prepare('UPDATE repairs SET track_hash = ? WHERE id = ?').run(sha256(token), id)
  return token
}

// ---------- staff -----------------------------------------------------------------------------------

export const repairListQuerySchema = z.strictObject({
  status: z.enum(REPAIR_STATUSES).optional(),
  q: z.string().trim().max(40).optional()
})

const toStaffView = (r: RepairRow) => ({
  id: r.id, reference: r.reference, status: r.status, customerName: r.customer_name, phone: r.phone, ...device(r), description: r.description,
  preferredDate: r.preferred_date, preferredSlot: r.preferred_slot, source: r.source,
  quoteCents: r.quote_cents, quoteText: r.quote_text, quoteResponse: r.quote_response, finalPriceCents: r.final_price_cents, paidCents: r.paid_cents,
  createdAt: r.created_at, updatedAt: r.updated_at
})

export function listRepairs(db: DatabaseSync, query: z.infer<typeof repairListQuerySchema>) {
  const where: string[] = []
  const params: string[] = []
  if (query.status) { where.push('status = ?'); params.push(query.status) }
  if (query.q) {
    const like = `%${query.q.replace(/[%_\\]/g, m => `\\${m}`)}%`
    where.push("(reference LIKE ? ESCAPE '\\' OR customer_name LIKE ? ESCAPE '\\' OR brand LIKE ? ESCAPE '\\' OR model LIKE ? ESCAPE '\\' OR phone = ?)")
    params.push(like, like, like, like, normaliseKenyanPhone(query.q) ?? '')
  }
  const sql = `SELECT ${COLUMNS} FROM repairs ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at DESC LIMIT 200`
  const rows = db.prepare(sql).all(...params) as unknown as RepairRow[]
  const counts = Object.fromEntries((db.prepare('SELECT status, COUNT(*) AS n FROM repairs GROUP BY status').all() as { status: string; n: number }[]).map(r => [r.status, r.n]))
  return { repairs: rows.map(toStaffView), counts }
}

export function repairForStaff(db: DatabaseSync, id: number) {
  const r = db.prepare(`SELECT ${COLUMNS} FROM repairs WHERE id = ?`).get(id) as RepairRow | undefined
  if (!r) return null
  return { ...toStaffView(r), events: events(db, r.id, true), payments: jobPayments(db, { kind: 'repair', id: r.id }) }
}

const cents = z.number().int().min(0).max(100_000_000)

export const repairUpdateSchema = z
  .strictObject({
    status: z.enum(REPAIR_STATUSES).optional(),
    // A new quote: what is wrong and what it costs. The customer sees the text, so no staff jargon.
    quote: z.strictObject({ cents, text: text(300).pipe(z.string().min(3)) }).optional(),
    // When the customer answers by phone or in the shop instead of on the tracking page.
    quoteResponse: z.enum(['approved', 'declined']).optional(),
    finalPriceCents: cents.optional(),
    note: text(500).optional()
  })
  .refine(
    v => v.status !== undefined || v.quote !== undefined || v.quoteResponse !== undefined || v.finalPriceCents !== undefined || (v.note && v.note.length > 0),
    'Nothing to change'
  )

export type RepairUpdate = z.infer<typeof repairUpdateSchema>

/**
 * Staff changes, each recorded in repair_events with who made it. A new quote moves the repair to
 * "quoted" and waits for the customer's answer again.
 */
export function updateRepair(db: DatabaseSync, id: number, change: RepairUpdate, staffId: number) {
  return transaction(db, () => {
    const current = db.prepare('SELECT status, quote_cents, quote_response, final_price_cents, paid_cents FROM repairs WHERE id = ?').get(id) as
      | { status: RepairStatus; quote_cents: number | null; quote_response: QuoteResponse | null; final_price_cents: number | null; paid_cents: number }
      | undefined
    if (!current) return { error: 'not_found' as const }
    // Refund first: a repair holding money is never cancelled.
    if (change.status === 'cancelled' && current.status !== 'cancelled' && current.paid_cents !== 0) throw new MoneyHeld()
    if (change.quoteResponse && !change.quote && current.quote_cents === null) return { error: 'no_quote' as const }

    const now = Date.now()
    const addEvent = db.prepare('INSERT INTO repair_events (repair_id, kind, status, price_cents, note, staff_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    let note = change.note ?? ''
    const take = () => {
      const n = note
      note = ''
      return n
    }
    let status = current.status

    if (change.quote) {
      db.prepare("UPDATE repairs SET quote_cents = ?, quote_text = ?, quote_response = NULL, status = 'quoted', updated_at = ? WHERE id = ?").run(change.quote.cents, change.quote.text, now, id)
      addEvent.run(id, 'quote', 'quoted', change.quote.cents, take(), staffId, now)
      status = 'quoted'
    }
    if (change.quoteResponse) {
      const quoteCents = change.quote?.cents ?? current.quote_cents
      db.prepare('UPDATE repairs SET quote_response = ?, updated_at = ? WHERE id = ?').run(change.quoteResponse, now, id)
      addEvent.run(id, change.quoteResponse, null, quoteCents, take(), staffId, now)
    }
    if (change.status && change.status !== status) {
      db.prepare('UPDATE repairs SET status = ?, updated_at = ? WHERE id = ?').run(change.status, now, id)
      addEvent.run(id, 'status', change.status, null, take(), staffId, now)
    }
    if (change.finalPriceCents !== undefined && change.finalPriceCents !== current.final_price_cents) {
      db.prepare('UPDATE repairs SET final_price_cents = ?, updated_at = ? WHERE id = ?').run(change.finalPriceCents, now, id)
      addEvent.run(id, 'price', null, change.finalPriceCents, take(), staffId, now)
    }
    if (note) addEvent.run(id, 'note', null, null, take(), staffId, now)
    return { repair: repairForStaff(db, id)! }
  })
}
