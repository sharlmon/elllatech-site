import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DatabaseSync } from 'node:sqlite'
import { openDb } from '../server/utils/db'
import { createBooking, bookingInputSchema, nairobiToday, updateBooking } from '../server/utils/bookings'
import { createRepair, repairInputSchema, updateRepair } from '../server/utils/repairs'
import { attachToCustomer } from '../server/utils/customers'
import { plainFirstName, resetMail, setTransport, verifyMail, type Mail } from '../server/utils/mailer'
import { jobSnapshot, notifyChange, notifyQuoteAnswer, notifyReceived } from '../server/utils/notify'

let db: DatabaseSync
let staffId: number
let sent: Mail[]

beforeEach(() => {
  db = openDb(':memory:')
  sent = []
  setTransport(async m => { sent.push(m) })
  vi.stubEnv('NUXT_PUBLIC_SITE_URL', 'https://example.test')
  vi.stubEnv('MAIL_STAFF', 'shop@example.test')
  staffId = Number(db.prepare("INSERT INTO staff (username, password_hash, role, created_at) VALUES ('wanjiru', 'x', 'staff', 0)").run().lastInsertRowid)
})
afterEach(() => { setTransport(null); vi.unstubAllEnvs() })

const customer = (verified: boolean, name = 'Amina Njeri') =>
  Number(db.prepare("INSERT INTO customers (email, name, password_hash, email_verified_at, created_at, last_login_at) VALUES (?, ?, 'x', ?, 0, 0)").run('amina@example.test', name, verified ? 1 : null).lastInsertRowid)

const booking = (who: number) => {
  const b = createBooking(db, bookingInputSchema.parse({ name: 'Visit http://spam.test', phone: '0712345678', handover: 'dropoff', location: '', preferredDate: nairobiToday(), preferredSlot: 'morning', quoteOnly: true, items: [] }))
  attachToCustomer(db, 'bookings', b.id, who)
  return b
}
const repair = (who: number) => {
  const r = createRepair(db, repairInputSchema.parse({ name: 'Amina', phone: '0712345678', deviceType: 'phone', problem: 'screen', preferredDate: nairobiToday(), preferredSlot: 'morning' }))
  attachToCustomer(db, 'repairs', r.id, who)
  return r
}
const toCustomer = () => sent.filter(m => m.to === 'amina@example.test')

describe('job emails', () => {
  it('confirms a booking to the customer and alerts the shop without customer details', () => {
    const b = booking(customer(true))
    notifyReceived(db, 'carpet', b.id, b.token)
    expect(sent.map(m => m.to)).toEqual(['amina@example.test', 'shop@example.test'])
    expect(sent[0]!.text).toContain(`https://example.test/track/${b.token}/`)
    expect(sent[0]!.text).toContain('Hello Amina,')
    for (const m of sent) expect(`${m.subject}${m.text}`).not.toContain('spam.test')
    expect(sent[1]!.text).not.toContain('0712')
    expect(sent[1]!.text).not.toContain(b.token)
  })

  it('never writes to an address that has not been confirmed', () => {
    const b = booking(customer(false))
    notifyReceived(db, 'carpet', b.id, b.token)
    expect(toCustomer()).toEqual([])
    expect(sent).toHaveLength(1)
  })

  it('writes once when a job becomes ready, and not for other steps or repeats', () => {
    const b = booking(customer(true))
    const change = (status: 'washing' | 'ready') => {
      const before = jobSnapshot(db, 'carpet', b.id)
      updateBooking(db, b.id, { status }, staffId)
      notifyChange(db, 'carpet', b.id, before)
    }
    change('washing')
    expect(sent).toEqual([])
    change('ready')
    change('ready')
    expect(toCustomer().map(m => m.subject)).toEqual([`${b.reference} is ready`])
  })

  it('sends the price of a quoted carpet job', () => {
    const b = booking(customer(true))
    const before = jobSnapshot(db, 'carpet', b.id)
    updateBooking(db, b.id, { finalPriceCents: 150000 }, staffId)
    notifyChange(db, 'carpet', b.id, before)
    expect(toCustomer()[0]!.text).toContain('KES 1,500')
  })

  it('sends a repair quote, and tells the shop the answer', () => {
    const r = repair(customer(true))
    const before = jobSnapshot(db, 'repair', r.id)
    updateRepair(db, r.id, { quote: { cents: 250000, text: 'New screen' } }, staffId)
    notifyChange(db, 'repair', r.id, before)
    expect(toCustomer()[0]!.subject).toBe(`Your quote for ${r.reference}`)
    notifyQuoteAnswer(db, r.id, 'approved')
    expect(sent.at(-1)).toMatchObject({ to: 'shop@example.test', subject: `Quote approved: ${r.reference}` })
  })

  it('keeps only letters in a first name', () => {
    expect(plainFirstName('www.spam.test now')).toBe('wwwspamtest')
    expect(plainFirstName("Wanjiru O'Neil")).toBe('Wanjiru')
    expect(plainFirstName('<<<>>>')).toBe('there')
    for (const m of [verifyMail('Buy at http://spam.test', 't'), resetMail('Buy at http://spam.test', 't')]) expect(m.text).not.toContain('spam.test')
  })
})
