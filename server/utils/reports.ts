// The staff "Today" screen and the owners' reports. Read-only queries over the bookings, repairs and
// shop tables. Days are Nairobi days (UTC+3, no daylight saving). Money is whole cents.
import type { DatabaseSync } from 'node:sqlite'
import { z } from 'zod'
import { nairobiToday } from './bookings'

const DAY_MS = 86400_000
/** Start of a Nairobi day (YYYY-MM-DD) in milliseconds. */
export const nairobiDayStart = (day: string) => Date.parse(`${day}T00:00:00+03:00`)
/** The Nairobi day a moment falls on. */
export const nairobiDay = (ms: number) => nairobiToday(new Date(ms))

const count = (db: DatabaseSync, sql: string, ...params: (string | number)[]) => (db.prepare(sql).get(...params) as { n: number }).n

/** What needs doing now, for every staff member. */
export function todayOverview(db: DatabaseSync, now = Date.now()) {
  const today = nairobiDay(now)
  const start = nairobiDayStart(today)
  const takings = db.prepare('SELECT method, COUNT(*) AS n, SUM(amount_cents) AS cents FROM payments WHERE created_at >= ? AND created_at < ? GROUP BY method').all(start, start + DAY_MS) as { method: string; n: number; cents: number }[]

  return {
    today,
    carpets: {
      toConfirm: count(db, "SELECT COUNT(*) AS n FROM bookings WHERE status = 'received'"),
      dueToday: count(db, "SELECT COUNT(*) AS n FROM bookings WHERE preferred_date = ? AND status IN ('received', 'confirmed')", today),
      ready: count(db, "SELECT COUNT(*) AS n FROM bookings WHERE status = 'ready'")
    },
    repairs: {
      dueToday: count(db, "SELECT COUNT(*) AS n FROM repairs WHERE preferred_date = ? AND status = 'received'", today),
      toQuote: count(db, "SELECT COUNT(*) AS n FROM repairs WHERE status IN ('checked_in', 'diagnosing')"),
      waitingForCustomer: count(db, "SELECT COUNT(*) AS n FROM repairs WHERE status = 'quoted' AND quote_response IS NULL"),
      approved: count(db, "SELECT COUNT(*) AS n FROM repairs WHERE status = 'quoted' AND quote_response = 'approved'"),
      ready: count(db, "SELECT COUNT(*) AS n FROM repairs WHERE status = 'ready'")
    },
    shop: {
      moneyToCheck: count(db, 'SELECT COUNT(*) AS n FROM orders WHERE needs_review = 1'),
      toPack: count(db, "SELECT COUNT(*) AS n FROM orders WHERE status = 'paid'"),
      payAtShop: count(db, "SELECT COUNT(*) AS n FROM orders WHERE status = 'placed'"),
      ready: count(db, "SELECT COUNT(*) AS n FROM orders WHERE status = 'ready'"),
      lowStock: (db.prepare('SELECT id, name, stock FROM products WHERE active = 1 AND stock <= 2 ORDER BY stock, name LIMIT 20').all() as { id: number; name: string; stock: number }[])
    },
    newToday: {
      carpets: count(db, 'SELECT COUNT(*) AS n FROM bookings WHERE created_at >= ?', start),
      repairs: count(db, 'SELECT COUNT(*) AS n FROM repairs WHERE created_at >= ?', start),
      orders: count(db, 'SELECT COUNT(*) AS n FROM orders WHERE created_at >= ?', start)
    },
    takingsToday: {
      byMethod: takings.map(t => ({ method: t.method, count: t.n, cents: t.cents })),
      totalCents: takings.reduce((sum, t) => sum + t.cents, 0)
    }
  }
}

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(d => !Number.isNaN(nairobiDayStart(d)) && nairobiDay(nairobiDayStart(d)) === d, 'Not a date')

/** A report period: whole Nairobi days, from and to both included, at most a year. */
export const reportRangeSchema = z
  .strictObject({ from: day, to: day })
  .refine(r => r.from <= r.to, 'From must be before to')
  .refine(r => (nairobiDayStart(r.to) - nairobiDayStart(r.from)) / DAY_MS < 366, 'At most a year')

export type ReportRange = z.infer<typeof reportRangeSchema>

const bounds = (r: ReportRange) => [nairobiDayStart(r.from), nairobiDayStart(r.to) + DAY_MS] as const

/** The owners' report for a period. */
export function businessReport(db: DatabaseSync, range: ReportRange) {
  const [start, end] = bounds(range)

  // Shop money: what actually came in (and went back out) in the period.
  const byMethod = (db.prepare('SELECT method, COUNT(*) AS n, SUM(amount_cents) AS cents FROM payments WHERE created_at >= ? AND created_at < ? GROUP BY method ORDER BY method').all(start, end) as
    { method: string; n: number; cents: number }[]).map(t => ({ method: t.method, count: t.n, cents: t.cents }))
  const perDay = new Map<string, number>()
  for (const p of db.prepare('SELECT amount_cents, created_at FROM payments WHERE created_at >= ? AND created_at < ?').all(start, end) as { amount_cents: number; created_at: number }[]) {
    const d = nairobiDay(p.created_at)
    perDay.set(d, (perDay.get(d) ?? 0) + p.amount_cents)
  }
  const days: { day: string; cents: number }[] = []
  for (let t = start; t < end; t += DAY_MS) days.push({ day: nairobiDay(t), cents: perDay.get(nairobiDay(t)) ?? 0 })

  const topProducts = (db.prepare(`
    SELECT i.product_id, i.name, SUM(i.quantity) AS qty, SUM(i.quantity * i.unit_price_cents) AS cents
    FROM order_items i JOIN orders o ON o.id = i.order_id
    WHERE o.status IN ('paid', 'ready', 'collected') AND o.created_at >= ? AND o.created_at < ?
    GROUP BY i.product_id ORDER BY qty DESC, cents DESC LIMIT 10`).all(start, end) as { product_id: number; name: string; qty: number; cents: number }[])
    .map(p => ({ productId: p.product_id, name: p.name, quantity: p.qty, cents: p.cents }))

  // Work finished in the period, valued at its final price. These are not payments: carpet and
  // repair money is taken at the counter and not recorded here yet.
  const finished = (table: 'bookings' | 'repairs', done: string) => {
    const events = table === 'bookings' ? 'booking_events' : 'repair_events'
    const key = table === 'bookings' ? 'booking_id' : 'repair_id'
    const row = db.prepare(`
      SELECT COUNT(*) AS n, COALESCE(SUM(t.final_price_cents), 0) AS cents, SUM(t.final_price_cents IS NULL) AS unpriced
      FROM ${table} t WHERE t.status = ? AND (SELECT MAX(e.created_at) FROM ${events} e WHERE e.${key} = t.id AND e.kind = 'status' AND e.status = ?) BETWEEN ? AND ?`)
      .get(done, done, start, end - 1) as { n: number; cents: number; unpriced: number | null }
    return { count: row.n, cents: row.cents, withoutPrice: row.unpriced ?? 0 }
  }

  const created = (table: 'bookings' | 'repairs' | 'orders') => count(db, `SELECT COUNT(*) AS n FROM ${table} WHERE created_at >= ? AND created_at < ?`, start, end)
  const quoteAnswers = Object.fromEntries((db.prepare("SELECT kind, COUNT(*) AS n FROM repair_events WHERE kind IN ('approved', 'declined') AND created_at >= ? AND created_at < ? GROUP BY kind").all(start, end) as { kind: string; n: number }[]).map(r => [r.kind, r.n]))

  // Where customers came from: the QR poster code, or none.
  const sources = new Map<string, { carpets: number; repairs: number; orders: number }>()
  for (const [table, field] of [['bookings', 'carpets'], ['repairs', 'repairs'], ['orders', 'orders']] as const) {
    for (const r of db.prepare(`SELECT source, COUNT(*) AS n FROM ${table} WHERE created_at >= ? AND created_at < ? GROUP BY source`).all(start, end) as { source: string; n: number }[]) {
      const s = sources.get(r.source) ?? { carpets: 0, repairs: 0, orders: 0 }
      s[field] = r.n
      sources.set(r.source, s)
    }
  }

  return {
    range,
    shop: {
      takings: { byMethod, totalCents: byMethod.reduce((sum, t) => sum + t.cents, 0) },
      perDay: days,
      ordersPlaced: created('orders'),
      ordersCollected: count(db, "SELECT COUNT(*) AS n FROM orders o WHERE o.status = 'collected' AND (SELECT MAX(e.created_at) FROM order_events e WHERE e.order_id = o.id AND e.kind = 'status' AND e.status = 'collected') BETWEEN ? AND ?", start, end - 1),
      topProducts
    },
    carpets: { booked: created('bookings'), completed: finished('bookings', 'completed') },
    repairs: { booked: created('repairs'), collected: finished('repairs', 'collected'), quotesApproved: quoteAnswers.approved ?? 0, quotesDeclined: quoteAnswers.declined ?? 0 },
    sources: [...sources.entries()]
      .map(([source, n]) => ({ source, ...n, total: n.carpets + n.repairs + n.orders }))
      .sort((a, b) => b.total - a.total || a.source.localeCompare(b.source))
  }
}

/** Every payment in the period, for the accountant. */
export function paymentsCsv(db: DatabaseSync, range: ReportRange) {
  const [start, end] = bounds(range)
  const rows = db.prepare(`
    SELECT p.created_at, o.reference, p.method, p.amount_cents, p.receipt, s.username
    FROM payments p JOIN orders o ON o.id = p.order_id LEFT JOIN staff s ON s.id = p.staff_id
    WHERE p.created_at >= ? AND p.created_at < ? ORDER BY p.id`).all(start, end) as
    { created_at: number; reference: string; method: string; amount_cents: number; receipt: string | null; username: string | null }[]
  const lines = [['Date and time (Nairobi)', 'Order', 'Method', 'Amount (KES)', 'Receipt', 'Recorded by']]
  for (const r of rows) {
    const local = new Date(r.created_at + 3 * 3600_000).toISOString().replace('T', ' ').slice(0, 16)
    lines.push([local, r.reference, r.method, (r.amount_cents / 100).toFixed(2), r.receipt ?? '', r.username ?? 'M-Pesa'])
  }
  return lines.map(l => l.map(csvCell).join(',')).join('\r\n') + '\r\n'
}

/** Quotes every cell, and stops spreadsheets reading a cell as a formula (CSV injection). */
export function csvCell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) && !/^-?\d+(\.\d+)?$/.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}
