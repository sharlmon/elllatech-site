import { describe, expect, it, beforeEach } from 'vitest'
import type { DatabaseSync } from 'node:sqlite'
import { openDb } from '../server/utils/db'
import { estimateCents, formatKes } from '../server/utils/pricing'
import { bookingReference, normaliseKenyanPhone } from '../server/utils/tokens'
import { hashPassword, verifyPassword, DUMMY_HASH } from '../server/utils/password'
import {
  bookingForCustomer, bookingForStaff, bookingInputSchema, createBooking, findBookingIdByReference, getCarpetRates, listBookings,
  nairobiToday, reissueTrackingToken, setCarpetRates, updateBooking, updateSchema
} from '../server/utils/bookings'

let db: DatabaseSync
let staffId: number

beforeEach(() => {
  db = openDb(':memory:')
  staffId = Number(db.prepare("INSERT INTO staff (username, password_hash, role, created_at) VALUES ('wanjiru', 'x', 'staff', 0)").run().lastInsertRowid)
})

const valid = (over: Record<string, unknown> = {}) => ({
  name: 'Achieng Otieno',
  phone: '0712 345 678',
  handover: 'pickup',
  location: 'Block C, house 12',
  preferredDate: nairobiToday(),
  preferredSlot: 'morning',
  items: [{ length: 5, width: 8 }],
  ...over
})

describe('pricing', () => {
  const rates = { rateCentsPerSqft: 3000, minChargeCents: 50000, pickupFeeCents: 10000 }

  it('charges area x rate, rounding each carpet up to the next cent', () => {
    // 5 x 8 = 40 sq ft at KES 30 = KES 1,200
    expect(estimateCents([{ lengthDft: 50, widthDft: 80 }], rates, 'dropoff')).toBe(120000)
    // 5.5 x 7.3 = 40.15 sq ft at 33 cents = 1324.95, rounded up to 1325 cents; minimum charge applies
    expect(estimateCents([{ lengthDft: 55, widthDft: 73 }], { ...rates, rateCentsPerSqft: 33, minChargeCents: 0 }, 'dropoff')).toBe(1325)
  })

  it('applies the minimum charge, then the pickup fee', () => {
    expect(estimateCents([{ lengthDft: 20, widthDft: 30 }], rates, 'dropoff')).toBe(50000)
    expect(estimateCents([{ lengthDft: 20, widthDft: 30 }], rates, 'pickup')).toBe(60000)
  })

  it('gives no estimate until a rate is set', () => {
    expect(estimateCents([{ lengthDft: 50, widthDft: 80 }], { ...rates, rateCentsPerSqft: null }, 'pickup')).toBeNull()
  })

  it('formats shillings', () => {
    expect(formatKes(120000)).toBe('KES 1,200')
    expect(formatKes(1325)).toBe('KES 13.25')
  })
})

describe('phone numbers and references', () => {
  it('accepts Kenyan mobile numbers in the usual forms', () => {
    for (const n of ['0712345678', '0712 345 678', '+254712345678', '254712345678', '712345678', '0112345678']) {
      expect(normaliseKenyanPhone(n)).toMatch(/^\+254[71]\d{8}$/)
    }
  })
  it('rejects anything else', () => {
    for (const n of ['12345', '0812345678', '+1 555 123 4567', '07123456789', 'abc']) expect(normaliseKenyanPhone(n)).toBeNull()
  })
  it('makes readable references without confusable characters', () => {
    for (let i = 0; i < 200; i++) expect(bookingReference()).toMatch(/^CW-[2-9A-HJKMNP-Z]{6}$/)
  })
})

describe('passwords', () => {
  it('hashes and verifies', async () => {
    const hash = await hashPassword('correct horse battery')
    expect(hash).not.toContain('correct horse')
    expect(await verifyPassword('correct horse battery', hash)).toBe(true)
    expect(await verifyPassword('wrong horse battery', hash)).toBe(false)
    expect(await verifyPassword('anything at all', DUMMY_HASH)).toBe(false)
  })
  it('refuses short passwords', async () => {
    await expect(hashPassword('short')).rejects.toThrow()
  })
})

describe('booking form validation', () => {
  it('accepts a normal booking', () => {
    expect(bookingInputSchema.safeParse(valid()).success).toBe(true)
  })
  it('rejects bad phone numbers, past dates, missing pickup location and too many carpets', () => {
    expect(bookingInputSchema.safeParse(valid({ phone: '12345' })).success).toBe(false)
    expect(bookingInputSchema.safeParse(valid({ preferredDate: '2020-01-01' })).success).toBe(false)
    expect(bookingInputSchema.safeParse(valid({ location: '' })).success).toBe(false)
    expect(bookingInputSchema.safeParse(valid({ handover: 'dropoff', location: '' })).success).toBe(true)
    expect(bookingInputSchema.safeParse(valid({ items: Array(11).fill({ length: 5, width: 8 }) })).success).toBe(false)
    expect(bookingInputSchema.safeParse(valid({ items: [{ length: 500, width: 8 }] })).success).toBe(false)
  })
  it('rejects unknown fields and filled-in honeypots', () => {
    expect(bookingInputSchema.safeParse(valid({ status: 'completed' })).success).toBe(false)
    expect(bookingInputSchema.safeParse(valid({ website: 'http://spam' })).success).toBe(false)
  })
})

describe('bookings', () => {
  const create = (over: Record<string, unknown> = {}) => createBooking(db, bookingInputSchema.parse(valid(over)))

  it('stores the booking and the estimate from the current rates', () => {
    setCarpetRates(db, { rateCentsPerSqft: 3000, minChargeCents: 0, pickupFeeCents: 10000 }, staffId)
    const b = create()
    expect(b.reference).toMatch(/^CW-/)
    expect(b.estimateCents).toBe(130000)
    const staff = bookingForStaff(db, b.id)!
    expect(staff.phone).toBe('+254712345678')
    expect(staff.items).toEqual([{ lengthFt: 5, widthFt: 8, label: '' }])
  })

  it('has no estimate before the owners set a price', () => {
    expect(getCarpetRates(db).rateCentsPerSqft).toBeNull()
    expect(create().estimateCents).toBeNull()
  })

  it('lets the customer track with the link, but shows no staff notes or names', () => {
    const b = create()
    updateBooking(db, b.id, updateSchema.parse({ status: 'confirmed', note: 'Customer prefers 10am' }), staffId)
    const view = bookingForCustomer(db, b.token)!
    expect(view.status).toBe('confirmed')
    expect(JSON.stringify(view)).not.toContain('10am')
    expect(JSON.stringify(view)).not.toContain('wanjiru')
    expect(JSON.stringify(view)).not.toContain('712345678')
    expect(bookingForCustomer(db, 'not-a-real-token-at-all-xxxx')).toBeNull()
    expect(bookingForCustomer(db, "' OR 1=1 --")).toBeNull()
  })

  it('finds a booking again from the reference and phone, and the old link stops working', () => {
    const b = create()
    expect(findBookingIdByReference(db, b.reference, '+254712345678')).toBe(b.id)
    expect(findBookingIdByReference(db, b.reference.toLowerCase(), '0712345678')).toBe(b.id)
    expect(findBookingIdByReference(db, b.reference, '0722000000')).toBeNull()
    const fresh = reissueTrackingToken(db, b.id)
    expect(bookingForCustomer(db, b.token)).toBeNull()
    expect(bookingForCustomer(db, fresh)?.reference).toBe(b.reference)
  })

  it('records every staff change, and the history cannot be edited or deleted', () => {
    const b = create()
    updateBooking(db, b.id, updateSchema.parse({ status: 'collected' }), staffId)
    updateBooking(db, b.id, updateSchema.parse({ finalPriceCents: 145000, note: 'Measured 5.5 x 8' }), staffId)
    const staff = bookingForStaff(db, b.id)!
    expect(staff.finalPriceCents).toBe(145000)
    expect(staff.events.map(e => e.kind)).toEqual(['created', 'status', 'price'])
    expect(staff.events[2]).toMatchObject({ by: 'wanjiru', note: 'Measured 5.5 x 8' })
    expect(() => db.exec('UPDATE booking_events SET note = 1')).toThrow(/append-only/)
    expect(() => db.exec('DELETE FROM booking_events')).toThrow(/append-only/)
  })

  it('searches by reference, name or phone, and treats search text as text', () => {
    const a = create()
    create({ name: 'Brian Kamau', phone: '0722111222' })
    expect(listBookings(db, { q: a.reference }).bookings).toHaveLength(1)
    expect(listBookings(db, { q: 'kamau' }).bookings).toHaveLength(1)
    expect(listBookings(db, { q: '0722 111 222' }).bookings).toHaveLength(1)
    expect(listBookings(db, { q: '%' }).bookings).toHaveLength(0)
    expect(listBookings(db, { status: 'received' }).counts.received).toBe(2)
  })
})

describe('carpet quote-only requests', () => {
  it('needs sizes unless a quote is asked for', () => {
    expect(bookingInputSchema.safeParse(valid({ items: [] })).success).toBe(false)
    expect(bookingInputSchema.safeParse(valid({ items: [], quoteOnly: true })).success).toBe(true)
  })

  it('saves no sizes and no estimate, and tells staff and the customer', () => {
    setCarpetRates(db, { rateCentsPerSqft: 3000, minChargeCents: 0, pickupFeeCents: 0 }, staffId)
    const made = createBooking(db, bookingInputSchema.parse(valid({ items: [], quoteOnly: true })))
    expect(made.estimateCents).toBeNull()
    const staff = bookingForStaff(db, made.id)!
    expect(staff.quoteOnly).toBe(true)
    expect(staff.items).toEqual([])
    expect(bookingForCustomer(db, made.token)?.quoteOnly).toBe(true)
  })

  it('ignores sizes sent with a quote request, and a normal booking is not quote-only', () => {
    const quote = createBooking(db, bookingInputSchema.parse(valid({ quoteOnly: true })))
    expect(bookingForStaff(db, quote.id)!.items).toEqual([])
    const normal = createBooking(db, bookingInputSchema.parse(valid()))
    expect(bookingForStaff(db, normal.id)!.quoteOnly).toBe(false)
    expect(bookingForStaff(db, normal.id)!.items).toHaveLength(1)
  })
})
