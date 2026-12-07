import { beforeEach, describe, expect, it } from 'vitest'
import type { DatabaseSync } from 'node:sqlite'
import { openDb } from '../server/utils/db'
import { bookingForCustomer, bookingForStaff, bookingInputSchema, createBooking, nairobiToday, updateBooking, updateSchema } from '../server/utils/bookings'
import { createRepair, repairForStaff, repairInputSchema, repairUpdateSchema, updateRepair } from '../server/utils/repairs'
import { createOrder, createProduct, orderInputSchema, orderUpdateSchema, updateOrder } from '../server/utils/shop'
import { MoneyHeld, jobPaymentSchema, recordJobPayment } from '../server/utils/payments'

let db: DatabaseSync
let staffId: number

beforeEach(() => {
  db = openDb(':memory:')
  staffId = Number(db.prepare("INSERT INTO staff (username, password_hash, role, created_at) VALUES ('otieno', 'x', 'staff', 0)").run().lastInsertRowid)
})

const carpet = () =>
  createBooking(db, bookingInputSchema.parse({ name: 'Achieng Otieno', phone: '0712345678', handover: 'dropoff', location: '', preferredDate: nairobiToday(), preferredSlot: 'morning', items: [{ length: 5, width: 8 }] }))
const repair = () =>
  createRepair(db, repairInputSchema.parse({ name: 'Brian Kamau', phone: '0722000111', deviceType: 'phone', brand: 'Tecno', problem: 'screen', preferredDate: nairobiToday(), preferredSlot: 'afternoon' }))
const pay = (kind: 'carpet' | 'repair', id: number, input: Record<string, unknown>) => recordJobPayment(db, { kind, id }, jobPaymentSchema.parse(input), staffId)

describe('carpet and repair payments', () => {
  it('records cash and M-Pesa at the counter, with who took it, and keeps a running total', () => {
    const c = carpet()
    expect(pay('carpet', c.id, { method: 'cash', cents: 100000 })).toEqual({ paidCents: 100000 })
    expect(pay('carpet', c.id, { method: 'mpesa_counter', cents: 50000, receipt: 'ska1b2c3d4' })).toEqual({ paidCents: 150000 })
    expect(bookingForStaff(db, c.id)).toMatchObject({
      paidCents: 150000,
      payments: [{ method: 'cash', amountCents: 100000, receipt: null, by: 'otieno' }, { method: 'mpesa_counter', amountCents: 50000, receipt: 'SKA1B2C3D4', by: 'otieno' }]
    })
    // The customer sees what is paid, never who took it.
    const view = bookingForCustomer(db, c.token)!
    expect(view.paidCents).toBe(150000)
    expect(JSON.stringify(view)).not.toContain('otieno')
  })

  it('only takes whole shillings, and M-Pesa needs its receipt code', () => {
    expect(jobPaymentSchema.safeParse({ method: 'cash', cents: 150050 }).success).toBe(false)
    expect(jobPaymentSchema.safeParse({ method: 'mpesa_counter', cents: 100000 }).success).toBe(false)
    expect(jobPaymentSchema.safeParse({ method: 'cash', cents: 100000, receipt: 'SKA1B2C3D4' }).success).toBe(false)
    expect(jobPaymentSchema.safeParse({ method: 'cash', cents: 0 }).success).toBe(false)
  })

  it('counts a receipt code once across the whole business: shop, carpets and repairs', () => {
    const c = carpet()
    const r = repair()
    pay('carpet', c.id, { method: 'mpesa_counter', cents: 100000, receipt: 'SKA0000001' })
    expect(pay('repair', r.id, { method: 'mpesa_counter', cents: 100000, receipt: 'SKA0000001' })).toEqual({ error: 'duplicate_receipt' })

    const product = createProduct(db, { name: 'Cable', category: 'cables', priceCents: 30000, stock: 1 }, staffId).id
    const o = createOrder(db, orderInputSchema.parse({ name: 'Mary', phone: '0711222333', paymentMethod: 'shop', items: [{ productId: product, quantity: 1 }] }))
    if ('error' in o) throw new Error('refused')
    expect(updateOrder(db, o.id, orderUpdateSchema.parse({ payment: { method: 'mpesa_counter', cents: 30000, receipt: 'SKA0000001' } }), staffId)).toEqual({ error: 'duplicate_receipt' })
    updateOrder(db, o.id, orderUpdateSchema.parse({ payment: { method: 'mpesa_counter', cents: 30000, receipt: 'SKA0000002' } }), staffId)
    expect(pay('repair', r.id, { method: 'mpesa_counter', cents: 30000, receipt: 'SKA0000002' })).toEqual({ error: 'duplicate_receipt' })
  })

  it('refunds as a new negative row, never more than was paid', () => {
    const r = repair()
    pay('repair', r.id, { method: 'cash', cents: 200000 })
    expect(pay('repair', r.id, { method: 'refund', cents: 300000 })).toEqual({ error: 'refund_too_big' })
    expect(pay('repair', r.id, { method: 'refund', cents: 200000, receipt: 'SKR0000001' })).toEqual({ paidCents: 0 })
    expect(repairForStaff(db, r.id)!.payments.map(p => p.amountCents)).toEqual([200000, -200000])
    expect(() => db.exec('UPDATE job_payments SET amount_cents = 1')).toThrow(/append-only/)
    expect(() => db.exec('DELETE FROM job_payments')).toThrow(/append-only/)
  })

  it('will not cancel a job holding money, and changes nothing when it refuses', () => {
    const c = carpet()
    pay('carpet', c.id, { method: 'cash', cents: 100000 })
    expect(() => updateBooking(db, c.id, updateSchema.parse({ status: 'cancelled', note: 'Customer changed mind' }), staffId)).toThrow(MoneyHeld)
    expect(bookingForStaff(db, c.id)).toMatchObject({ status: 'received' })
    expect(bookingForStaff(db, c.id)!.events.filter(e => e.note === 'Customer changed mind')).toHaveLength(0)

    const r = repair()
    pay('repair', r.id, { method: 'cash', cents: 50000 })
    expect(() => updateRepair(db, r.id, repairUpdateSchema.parse({ status: 'cancelled' }), staffId)).toThrow(MoneyHeld)
    pay('repair', r.id, { method: 'refund', cents: 50000 })
    expect(updateRepair(db, r.id, repairUpdateSchema.parse({ status: 'cancelled' }), staffId)).toMatchObject({ repair: { status: 'cancelled' } })
    // A cancelled job takes no more money in.
    expect(pay('repair', r.id, { method: 'cash', cents: 50000 })).toEqual({ error: 'cancelled' })
  })

  it('refuses unknown jobs, and a payment must belong to exactly one job', () => {
    expect(pay('carpet', 999, { method: 'cash', cents: 100000 })).toEqual({ error: 'not_found' })
    expect(() => db.prepare("INSERT INTO job_payments (method, amount_cents, staff_id, created_at) VALUES ('cash', 100, ?, 0)").run(staffId)).toThrow()
  })
})
