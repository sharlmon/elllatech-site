import { beforeEach, describe, expect, it } from 'vitest'
import type { DatabaseSync } from 'node:sqlite'
import { openDb } from '../server/utils/db'
import { nairobiToday } from '../server/utils/bookings'
import {
  createRepair, findRepairIdByReference, listRepairs, reissueRepairToken, repairForCustomer, repairForStaff, repairInputSchema,
  repairUpdateSchema, respondToQuote, updateRepair
} from '../server/utils/repairs'

let db: DatabaseSync
let staffId: number

beforeEach(() => {
  db = openDb(':memory:')
  staffId = Number(db.prepare("INSERT INTO staff (username, password_hash, role, created_at) VALUES ('otieno', 'x', 'staff', 0)").run().lastInsertRowid)
})

const valid = (over: Record<string, unknown> = {}) => ({
  name: 'Brian Kamau',
  phone: '0722 000 111',
  deviceType: 'phone',
  brand: 'Samsung',
  model: 'Galaxy A14',
  problem: 'battery',
  description: 'Drains by midday',
  preferredDate: nairobiToday(),
  preferredSlot: 'afternoon',
  ...over
})

const book = (over: Record<string, unknown> = {}) => createRepair(db, repairInputSchema.parse(valid(over)))
const staffChange = (id: number, change: Record<string, unknown>) => updateRepair(db, id, repairUpdateSchema.parse(change), staffId)

describe('repair form validation', () => {
  it('accepts a normal repair booking', () => {
    expect(repairInputSchema.safeParse(valid()).success).toBe(true)
    expect(repairInputSchema.safeParse(valid({ model: undefined, description: undefined })).success).toBe(true)
  })

  it('rejects bad phones, unknown devices or problems, past dates, extra fields and filled honeypots', () => {
    expect(repairInputSchema.safeParse(valid({ phone: '12345' })).success).toBe(false)
    expect(repairInputSchema.safeParse(valid({ deviceType: 'toaster' })).success).toBe(false)
    expect(repairInputSchema.safeParse(valid({ problem: 'haunted' })).success).toBe(false)
    expect(repairInputSchema.safeParse(valid({ preferredDate: '2020-01-01' })).success).toBe(false)
    expect(repairInputSchema.safeParse(valid({ passcode: '1234' })).success).toBe(false)
    expect(repairInputSchema.safeParse(valid({ website: 'spam' })).success).toBe(false)
  })
})

describe('repair make is optional', () => {
  it('books a repair with no make or model, and shows it as empty', () => {
    expect(repairInputSchema.safeParse(valid({ brand: undefined, model: undefined })).success).toBe(true)
    const made = book({ brand: ' ', model: undefined })
    expect(repairForStaff(db, made.id)?.brand).toBe('')
  })
})

describe('repairs', () => {
  it('stores the repair with an RP reference and a hashed tracking token', () => {
    const r = book()
    expect(r.reference).toMatch(/^RP-[2-9A-HJKMNP-Z]{6}$/)
    const row = db.prepare('SELECT track_hash, phone, status FROM repairs WHERE id = ?').get(r.id) as { track_hash: string; phone: string; status: string }
    expect(row.track_hash).not.toContain(r.token)
    expect(row.phone).toBe('+254722000111')
    expect(row.status).toBe('received')
  })

  it('shows the customer their repair without the phone number, staff notes or staff names', () => {
    const r = book()
    staffChange(r.id, { status: 'checked_in', note: 'Back cover cracked too' })
    const view = repairForCustomer(db, r.token)!
    expect(view).toMatchObject({ reference: r.reference, status: 'checked_in', firstName: 'Brian', brand: 'Samsung' })
    const json = JSON.stringify(view)
    expect(json).not.toContain('+254722000111')
    expect(json).not.toContain('Back cover')
    expect(json).not.toContain('otieno')
    expect(repairForCustomer(db, 'not-a-real-token-at-all-xyz')).toBeNull()
  })

  it('runs the quote: staff quote, the customer approves once, and the answer cannot be changed from the page', () => {
    const r = book()
    expect(respondToQuote(db, r.token, 'approved')).toEqual({ error: 'not_waiting' })
    staffChange(r.id, { quote: { cents: 350000, text: 'New battery, fitted today' } })
    expect(repairForCustomer(db, r.token)).toMatchObject({ status: 'quoted', quoteCents: 350000, quoteText: 'New battery, fitted today', quoteResponse: null })

    const answered = respondToQuote(db, r.token, 'approved')
    expect(answered).toMatchObject({ repair: { quoteResponse: 'approved' } })
    expect(respondToQuote(db, r.token, 'declined')).toEqual({ error: 'not_waiting' })
    expect(respondToQuote(db, 'not-a-real-token-at-all-xyz', 'declined')).toEqual({ error: 'not_found' })

    // The approval is in the history as the customer's own action (no staff member).
    const events = repairForStaff(db, r.id)!.events
    expect(events.find(e => e.kind === 'approved')).toMatchObject({ priceCents: 350000, by: null })
  })

  it('asks again when staff change the quote', () => {
    const r = book()
    staffChange(r.id, { quote: { cents: 350000, text: 'New battery' } })
    respondToQuote(db, r.token, 'declined')
    staffChange(r.id, { quote: { cents: 300000, text: 'New battery, cheaper part' } })
    expect(repairForCustomer(db, r.token)).toMatchObject({ quoteCents: 300000, quoteResponse: null })
    expect(respondToQuote(db, r.token, 'approved')).toMatchObject({ repair: { quoteResponse: 'approved' } })
  })

  it('lets staff record an answer given by phone, but only once there is a quote', () => {
    const r = book()
    expect(staffChange(r.id, { quoteResponse: 'approved' })).toEqual({ error: 'no_quote' })
    staffChange(r.id, { quote: { cents: 150000, text: 'Charging port' } })
    staffChange(r.id, { quoteResponse: 'approved', status: 'repairing', note: 'Approved on the phone' })
    const s = repairForStaff(db, r.id)!
    expect(s).toMatchObject({ status: 'repairing', quoteResponse: 'approved' })
    expect(s.events.find(e => e.kind === 'approved')).toMatchObject({ by: 'otieno', note: 'Approved on the phone' })
  })

  it('finds a repair again from the reference and phone, and the old link stops working', () => {
    const r = book()
    expect(findRepairIdByReference(db, r.reference.toLowerCase(), '+254 722 000 111')).toBe(r.id)
    expect(findRepairIdByReference(db, r.reference, '0700000000')).toBeNull()
    expect(findRepairIdByReference(db, 'CW-ABCDEF', '0722000111')).toBeNull()
    const fresh = reissueRepairToken(db, r.id)
    expect(repairForCustomer(db, r.token)).toBeNull()
    expect(repairForCustomer(db, fresh)).not.toBeNull()
  })

  it('keeps an append-only history', () => {
    const r = book()
    staffChange(r.id, { status: 'diagnosing' })
    expect(() => db.exec('UPDATE repair_events SET note = 1')).toThrow(/append-only/)
    expect(() => db.exec('DELETE FROM repair_events')).toThrow(/append-only/)
  })

  it('lists and searches by reference, name, brand, model or phone, treating search text as text', () => {
    const a = book()
    book({ name: 'Mary Wambui', phone: '0711222333', brand: 'Tecno', model: 'Spark 10' })
    expect(listRepairs(db, {}).repairs).toHaveLength(2)
    expect(listRepairs(db, { q: 'spark' }).repairs.map(r => r.customerName)).toEqual(['Mary Wambui'])
    expect(listRepairs(db, { q: a.reference }).repairs).toHaveLength(1)
    expect(listRepairs(db, { q: '0722 000 111' }).repairs).toHaveLength(1)
    expect(listRepairs(db, { q: '%' }).repairs).toHaveLength(0)
    expect(listRepairs(db, { status: 'quoted' }).repairs).toHaveLength(0)
    expect(listRepairs(db, {}).counts).toEqual({ received: 2 })
  })
})
