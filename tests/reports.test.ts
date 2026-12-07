import { beforeEach, describe, expect, it } from 'vitest'
import type { DatabaseSync } from 'node:sqlite'
import { openDb } from '../server/utils/db'
import { bookingInputSchema, createBooking, nairobiToday, updateBooking, updateSchema } from '../server/utils/bookings'
import { createRepair, repairInputSchema, respondToQuote, repairUpdateSchema, updateRepair } from '../server/utils/repairs'
import { createOrder, createProduct, orderInputSchema, orderUpdateSchema, updateOrder } from '../server/utils/shop'
import { jobPaymentSchema, recordJobPayment } from '../server/utils/payments'
import { businessReport, csvCell, nairobiDay, nairobiDayStart, paymentsCsv, reportRangeSchema, todayOverview } from '../server/utils/reports'

let db: DatabaseSync
let staffId: number
let charger: number

beforeEach(() => {
  db = openDb(':memory:')
  staffId = Number(db.prepare("INSERT INTO staff (username, password_hash, role, created_at) VALUES ('wanjiru', 'x', 'admin', 0)").run().lastInsertRowid)
  charger = createProduct(db, { name: 'Fast charger', category: 'chargers', priceCents: 120000, stock: 3 }, staffId).id
})

const today = nairobiToday()
const range = reportRangeSchema.parse({ from: today, to: today })

const carpet = (over: Record<string, unknown> = {}) =>
  createBooking(db, bookingInputSchema.parse({ name: 'Achieng Otieno', phone: '0712345678', handover: 'dropoff', location: '', preferredDate: today, preferredSlot: 'morning', items: [{ length: 5, width: 8 }], ...over }))
const repair = (over: Record<string, unknown> = {}) =>
  createRepair(db, repairInputSchema.parse({ name: 'Brian Kamau', phone: '0722000111', deviceType: 'phone', brand: 'Tecno', problem: 'screen', preferredDate: today, preferredSlot: 'afternoon', ...over }))
const order = (paymentMethod: 'shop' | 'mpesa', source?: string) => {
  const o = createOrder(db, orderInputSchema.parse({ name: 'Mary Wambui', phone: '0711222333', paymentMethod, items: [{ productId: charger, quantity: 1 }], ...(source ? { source } : {}) }))
  if ('error' in o) throw new Error('refused')
  return o
}

describe('Nairobi days', () => {
  it('starts a day at midnight Nairobi time', () => {
    expect(new Date(nairobiDayStart('2026-12-08')).toISOString()).toBe('2026-12-07T21:00:00.000Z')
    expect(nairobiDay(Date.parse('2026-12-07T21:30:00Z'))).toBe('2026-12-08')
  })

  it('accepts only real dates, in order, up to a year', () => {
    expect(reportRangeSchema.safeParse({ from: '2026-12-01', to: '2026-12-31' }).success).toBe(true)
    expect(reportRangeSchema.safeParse({ from: '2026-02-30', to: '2026-03-01' }).success).toBe(false)
    expect(reportRangeSchema.safeParse({ from: '2026-12-31', to: '2026-12-01' }).success).toBe(false)
    expect(reportRangeSchema.safeParse({ from: '2025-01-01', to: '2026-12-31' }).success).toBe(false)
    expect(reportRangeSchema.safeParse({ from: '2026-12-01', to: '2026-12-31', extra: 1 }).success).toBe(false)
  })
})

describe('the Today screen', () => {
  it('counts what needs doing across carpets, repairs and the shop', () => {
    carpet()
    const r = repair()
    updateRepair(db, r.id, repairUpdateSchema.parse({ quote: { cents: 250000, text: 'New screen' } }), staffId)
    const paid = order('shop')
    updateOrder(db, paid.id, orderUpdateSchema.parse({ payment: { method: 'cash', cents: 120000 } }), staffId)
    order('shop')
    db.prepare('UPDATE orders SET needs_review = 1 WHERE id = ?').run(paid.id)

    const t = todayOverview(db)
    expect(t.today).toBe(today)
    expect(t.carpets).toEqual({ toConfirm: 1, dueToday: 1, ready: 0 })
    expect(t.repairs).toMatchObject({ dueToday: 0, waitingForCustomer: 1, approved: 0 })
    expect(t.shop).toMatchObject({ moneyToCheck: 1, toPack: 1, payAtShop: 1, lowStock: [{ id: charger, stock: 1 }] })
    expect(t.newToday).toEqual({ carpets: 1, repairs: 1, orders: 2 })
    expect(t.takingsToday).toEqual({ byMethod: [{ method: 'cash', count: 1, cents: 120000 }], byLine: { shop: 120000, carpet: 0, repair: 0 }, totalCents: 120000 })
  })

  it('does not count yesterday\'s money as today\'s', () => {
    const o = order('shop')
    updateOrder(db, o.id, orderUpdateSchema.parse({ payment: { method: 'cash', cents: 120000 } }), staffId)
    expect(todayOverview(db, Date.now() + 86400_000).takingsToday.totalCents).toBe(0)
  })
})

describe('reports', () => {
  it('adds up shop takings by method, net of refunds, with a total per day', () => {
    const a = order('shop', 'gate')
    updateOrder(db, a.id, orderUpdateSchema.parse({ payment: { method: 'mpesa_counter', cents: 120000, receipt: 'SKA0000001' } }), staffId)
    const b = order('shop')
    updateOrder(db, b.id, orderUpdateSchema.parse({ payment: { method: 'cash', cents: 120000 } }), staffId)
    updateOrder(db, b.id, orderUpdateSchema.parse({ refund: { cents: 120000 } }), staffId)

    const r = businessReport(db, range)
    expect(r.takings.totalCents).toBe(120000)
    expect(r.takings.byMethod).toEqual([
      { method: 'cash', count: 1, cents: 120000 },
      { method: 'mpesa_counter', count: 1, cents: 120000 },
      { method: 'refund', count: 1, cents: -120000 }
    ])
    expect(r.perDay).toEqual([{ day: today, cents: 120000 }])
    expect(r.shop.ordersPlaced).toBe(2)
    expect(r.shop.topProducts).toEqual([{ productId: charger, name: 'Fast charger', quantity: 2, cents: 240000 }])
  })

  it('values finished carpets and repairs at their final price, and says which had none', () => {
    const c = carpet({ source: 'noticeboard' })
    updateBooking(db, c.id, updateSchema.parse({ finalPriceCents: 150000 }), staffId)
    updateBooking(db, c.id, updateSchema.parse({ status: 'completed' }), staffId)
    const r = repair({ source: 'gate' })
    updateRepair(db, r.id, repairUpdateSchema.parse({ quote: { cents: 250000, text: 'New screen' } }), staffId)
    respondToQuote(db, r.token, 'approved')
    updateRepair(db, r.id, repairUpdateSchema.parse({ status: 'collected' }), staffId)

    const rep = businessReport(db, range)
    expect(rep.carpets).toEqual({ booked: 1, completed: { count: 1, cents: 150000, withoutPrice: 0 } })
    expect(rep.repairs).toEqual({ booked: 1, collected: { count: 1, cents: 0, withoutPrice: 1 }, quotesApproved: 1, quotesDeclined: 0 })
    expect(rep.sources).toEqual([
      { source: 'gate', carpets: 0, repairs: 1, orders: 0, total: 1 },
      { source: 'noticeboard', carpets: 1, repairs: 0, orders: 0, total: 1 }
    ])
  })

  it('leaves out anything outside the period', () => {
    order('shop')
    const tomorrow = nairobiDay(Date.now() + 86400_000)
    const r = businessReport(db, reportRangeSchema.parse({ from: tomorrow, to: tomorrow }))
    expect(r.shop.ordersPlaced).toBe(0)
    expect(r.sources).toEqual([])
  })
})

describe('takings across the business', () => {
  it('adds carpet and repair money taken at the counter to the shop\'s, by line and by method', () => {
    const o = order('shop')
    updateOrder(db, o.id, orderUpdateSchema.parse({ payment: { method: 'cash', cents: 120000 } }), staffId)
    const c = carpet()
    recordJobPayment(db, { kind: 'carpet', id: c.id }, jobPaymentSchema.parse({ method: 'mpesa_counter', cents: 150000, receipt: 'SKA0000009' }), staffId)
    const r = repair()
    recordJobPayment(db, { kind: 'repair', id: r.id }, jobPaymentSchema.parse({ method: 'cash', cents: 250000 }), staffId)

    const rep = businessReport(db, range)
    expect(rep.takings).toEqual({
      byMethod: [{ method: 'cash', count: 2, cents: 370000 }, { method: 'mpesa_counter', count: 1, cents: 150000 }],
      byLine: { shop: 120000, carpet: 150000, repair: 250000 },
      totalCents: 520000
    })
    expect(todayOverview(db).takingsToday.totalCents).toBe(520000)
    const csv = paymentsCsv(db, range)
    expect(csv).toContain(`"Carpet wash","${c.reference}","mpesa_counter","1500.00","SKA0000009","wanjiru"`)
    expect(csv).toContain(`"Repair","${r.reference}","cash","2500.00","","wanjiru"`)
  })
})

describe('payments CSV', () => {
  it('lists every payment, quoted, with formula-looking text defused', () => {
    const o = order('shop')
    updateOrder(db, o.id, orderUpdateSchema.parse({ payment: { method: 'cash', cents: 120000 } }), staffId)
    const lines = paymentsCsv(db, range).trim().split('\r\n')
    expect(lines[0]).toBe('"Date and time (Nairobi)","For","Reference","Method","Amount (KES)","Receipt","Recorded by"')
    expect(lines[1]).toMatch(new RegExp(`^"${today} \\d\\d:\\d\\d","Shop","${o.reference}","cash","1200.00","","wanjiru"$`))
    expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"')
    expect(csvCell('-1200.00')).toBe('"-1200.00"')
    expect(csvCell('@SUM(A1)')).toBe('"\'@SUM(A1)"')
  })
})
