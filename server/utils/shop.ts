// The accessories shop: products and stock, orders collected at the shop, and payment by M-Pesa
// prompt (STK push) or at the counter. Every function takes the database so the tests can use an
// in-memory one; the M-Pesa client is passed in too. Callers check who is allowed to do what.
//
// Payment rule: an order is marked paid only when Safaricom itself, asked by us, says the prompt was
// paid. A callback alone is never enough. Money that does not add up (a late payment on a cancelled
// order, a different amount, a callback we could not confirm) sets needs_review for a person.
import type { DatabaseSync } from 'node:sqlite'
import { z } from 'zod'
import { transaction } from './db'
import { text } from './bookings'
import { securityLog } from './http'
import type { MpesaClient, parseCallback } from './mpesa'
import { receiptTaken } from './payments'
import { bookingReference, normaliseKenyanPhone, randomToken, sha256 } from './tokens'

export const PRODUCT_CATEGORIES = ['chargers', 'cables', 'audio', 'cases', 'power', 'storage', 'other'] as const
export const ORDER_STATUSES = ['awaiting_payment', 'placed', 'paid', 'ready', 'collected', 'cancelled'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

/** An unpaid M-Pesa order holds its stock for 30 minutes; a pay-at-the-shop order for 3 days. */
export const HOLD_MPESA_MS = 30 * 60_000
export const HOLD_SHOP_MS = 3 * 86400_000
const MAX_PROMPTS_PER_10_MIN = 3

// Whole shillings only: M-Pesa takes whole shillings, and prices in the shop are whole shillings.
const shillings = z.number().int().min(100).max(50_000_000).refine(c => c % 100 === 0, 'Whole shillings only')

// ---------- products --------------------------------------------------------------------------------

export const productInputSchema = z.strictObject({
  name: text(80).pipe(z.string().min(2)),
  category: z.enum(PRODUCT_CATEGORIES),
  description: text(300).optional(),
  priceCents: shillings,
  stock: z.number().int().min(0).max(10_000).optional(),
  active: z.boolean().optional()
})

export const productUpdateSchema = z
  .strictObject({
    name: text(80).pipe(z.string().min(2)).optional(),
    category: z.enum(PRODUCT_CATEGORIES).optional(),
    description: text(300).optional(),
    priceCents: shillings.optional(),
    active: z.boolean().optional(),
    // Stock arriving (restock, positive) or a count correction (adjust, either way).
    stock: z.strictObject({ change: z.number().int().min(-10_000).max(10_000).refine(n => n !== 0), reason: z.enum(['restock', 'adjust']), note: text(200).optional() }).optional()
  })
  .refine(v => Object.values(v).some(x => x !== undefined), 'Nothing to change')

export type ProductUpdate = z.infer<typeof productUpdateSchema>

interface ProductRow { id: number; name: string; category: string; description: string; price_cents: number; stock: number; active: number; updated_at: number }

const toProduct = (r: ProductRow) => ({ id: r.id, name: r.name, category: r.category, description: r.description, priceCents: r.price_cents, stock: r.stock, active: !!r.active, updatedAt: r.updated_at })

export function createProduct(db: DatabaseSync, input: z.infer<typeof productInputSchema>, staffId: number) {
  return transaction(db, () => {
    const now = Date.now()
    const id = Number(db.prepare('INSERT INTO products (name, category, description, price_cents, stock, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(input.name, input.category, input.description ?? '', input.priceCents, input.stock ?? 0, input.active === false ? 0 : 1, now, now).lastInsertRowid)
    if (input.stock) db.prepare("INSERT INTO stock_movements (product_id, change, reason, staff_id, created_at) VALUES (?, ?, 'restock', ?, ?)").run(id, input.stock, staffId, now)
    return productForStaff(db, id)!
  })
}

export function productForStaff(db: DatabaseSync, id: number) {
  const r = db.prepare('SELECT id, name, category, description, price_cents, stock, active, updated_at FROM products WHERE id = ?').get(id) as ProductRow | undefined
  return r ? toProduct(r) : null
}

export function listProductsForStaff(db: DatabaseSync) {
  const rows = db.prepare('SELECT id, name, category, description, price_cents, stock, active, updated_at FROM products ORDER BY active DESC, category, name').all() as unknown as ProductRow[]
  return rows.map(toProduct)
}

/** For the public shop: what is on sale. Stock is shown as "in stock" up to 10, never the full count. */
export function listShopProducts(db: DatabaseSync) {
  const rows = db.prepare('SELECT id, name, category, description, price_cents, stock, active, updated_at FROM products WHERE active = 1 ORDER BY category, name').all() as unknown as ProductRow[]
  return rows.map(r => ({ id: r.id, name: r.name, category: r.category, description: r.description, priceCents: r.price_cents, available: Math.min(r.stock, 10) }))
}

export function updateProduct(db: DatabaseSync, id: number, change: ProductUpdate, staffId: number) {
  return transaction(db, () => {
    const current = db.prepare('SELECT stock FROM products WHERE id = ?').get(id) as { stock: number } | undefined
    if (!current) return { error: 'not_found' as const }
    if (change.stock && current.stock + change.stock.change < 0) return { error: 'negative_stock' as const }
    const now = Date.now()
    const sets: string[] = []
    const params: (string | number)[] = []
    if (change.name !== undefined) { sets.push('name = ?'); params.push(change.name) }
    if (change.category !== undefined) { sets.push('category = ?'); params.push(change.category) }
    if (change.description !== undefined) { sets.push('description = ?'); params.push(change.description) }
    if (change.priceCents !== undefined) { sets.push('price_cents = ?'); params.push(change.priceCents) }
    if (change.active !== undefined) { sets.push('active = ?'); params.push(change.active ? 1 : 0) }
    if (change.stock) {
      sets.push('stock = stock + ?')
      params.push(change.stock.change)
      db.prepare('INSERT INTO stock_movements (product_id, change, reason, note, staff_id, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(id, change.stock.change, change.stock.reason, change.stock.note ?? '', staffId, now)
    }
    db.prepare(`UPDATE products SET ${sets.join(', ')}, updated_at = ? WHERE id = ?`).run(...params, now, id)
    return { product: productForStaff(db, id)! }
  })
}

// ---------- placing an order ------------------------------------------------------------------------

export const orderInputSchema = z
  .strictObject({
    name: text(80).pipe(z.string().min(2)),
    phone: z.string().max(20),
    paymentMethod: z.enum(['mpesa', 'shop']),
    items: z.array(z.strictObject({ productId: z.number().int().positive(), quantity: z.number().int().min(1).max(20) })).min(1).max(20),
    source: z.string().regex(/^[a-z0-9-]{1,24}$/).optional(),
    website: z.string().max(0).optional()
  })
  .superRefine((v, ctx) => {
    if (!normaliseKenyanPhone(v.phone)) ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Enter a Kenyan mobile number, such as 0712 345 678.' })
  })

export type OrderInput = z.infer<typeof orderInputSchema>

type OrderProblem = { productId: number; available: number }

/**
 * Places an order at today's prices from the database (the browser's prices are never used) and
 * holds the stock. Returns the problems instead when something is no longer on sale or not in stock.
 */
export function createOrder(db: DatabaseSync, input: OrderInput, now = Date.now()) {
  const wanted = new Map<number, number>()
  for (const i of input.items) wanted.set(i.productId, (wanted.get(i.productId) ?? 0) + i.quantity)

  return transaction(db, () => {
    const problems: OrderProblem[] = []
    const lines: { product: ProductRow; quantity: number }[] = []
    for (const [productId, quantity] of wanted) {
      const p = db.prepare('SELECT id, name, category, description, price_cents, stock, active, updated_at FROM products WHERE id = ?').get(productId) as ProductRow | undefined
      if (!p || !p.active) problems.push({ productId, available: 0 })
      else if (p.stock < quantity || quantity > 20) problems.push({ productId, available: Math.min(p.stock, 20) })
      else lines.push({ product: p, quantity })
    }
    if (problems.length) return { error: 'unavailable' as const, problems }

    const total = lines.reduce((sum, l) => sum + l.product.price_cents * l.quantity, 0)
    const token = randomToken()
    const reference = uniqueReference(db)
    const status: OrderStatus = input.paymentMethod === 'mpesa' ? 'awaiting_payment' : 'placed'
    const expires = now + (input.paymentMethod === 'mpesa' ? HOLD_MPESA_MS : HOLD_SHOP_MS)
    const id = Number(db.prepare('INSERT INTO orders (reference, track_hash, status, payment_method, customer_name, phone, total_cents, source, expires_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(reference, sha256(token), status, input.paymentMethod, input.name, normaliseKenyanPhone(input.phone)!, total, input.source ?? '', expires, now, now).lastInsertRowid)
    lines.forEach((l, position) => {
      db.prepare('INSERT INTO order_items (order_id, position, product_id, name, unit_price_cents, quantity) VALUES (?, ?, ?, ?, ?, ?)').run(id, position, l.product.id, l.product.name, l.product.price_cents, l.quantity)
      db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(l.quantity, l.product.id)
      db.prepare("INSERT INTO stock_movements (product_id, change, reason, order_id, created_at) VALUES (?, ?, 'order', ?, ?)").run(l.product.id, -l.quantity, id, now)
    })
    db.prepare("INSERT INTO order_events (order_id, kind, status, amount_cents, created_at) VALUES (?, 'created', ?, ?, ?)").run(id, status, total, now)
    return { id, reference, token, totalCents: total, paymentMethod: input.paymentMethod }
  })
}

function uniqueReference(db: DatabaseSync) {
  for (;;) {
    const ref = bookingReference('SH')
    if (!db.prepare('SELECT 1 FROM orders WHERE reference = ?').get(ref)) return ref
  }
}

function releaseStock(db: DatabaseSync, orderId: number, staffId: number | null, now: number) {
  const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ? ORDER BY position').all(orderId) as { product_id: number; quantity: number }[]
  for (const i of items) {
    db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(i.quantity, i.product_id)
    db.prepare("INSERT INTO stock_movements (product_id, change, reason, order_id, staff_id, created_at) VALUES (?, ?, 'order_cancelled', ?, ?, ?)").run(i.product_id, i.quantity, orderId, staffId, now)
  }
}

/**
 * Cancels unpaid orders whose hold has run out and puts their stock back. Skips any order with an
 * M-Pesa prompt sent in the last 10 minutes or a payment waiting for a person.
 */
export function expireOrders(db: DatabaseSync, now = Date.now()) {
  const due = db.prepare(`
    SELECT o.id FROM orders o
    WHERE o.status IN ('awaiting_payment', 'placed') AND o.paid_cents = 0 AND o.expires_at < ?
      AND NOT EXISTS (SELECT 1 FROM mpesa_requests r WHERE r.order_id = o.id AND (r.state = 'unconfirmed' OR (r.state = 'pending' AND r.created_at > ?)))
  `).all(now, now - 10 * 60_000) as { id: number }[]
  for (const { id } of due) {
    transaction(db, () => {
      const changed = db.prepare("UPDATE orders SET status = 'cancelled', expires_at = NULL, updated_at = ? WHERE id = ? AND status IN ('awaiting_payment', 'placed') AND paid_cents = 0").run(now, id)
      if (!changed.changes) return
      releaseStock(db, id, null, now)
      db.prepare("INSERT INTO order_events (order_id, kind, status, note, created_at) VALUES (?, 'status', 'cancelled', 'Not paid in time', ?)").run(id, now)
    })
  }
  return due.length
}

// ---------- money -----------------------------------------------------------------------------------

type PaymentMethod = 'mpesa_prompt' | 'mpesa_counter' | 'cash' | 'refund'

function flagReview(db: DatabaseSync, orderId: number, reason: string, now: number) {
  db.prepare('UPDATE orders SET needs_review = 1, updated_at = ? WHERE id = ?').run(now, orderId)
  db.prepare("INSERT INTO order_events (order_id, kind, note, created_at) VALUES (?, 'review', ?, ?)").run(orderId, reason, now)
  securityLog('order_needs_review', { order: orderId })
}

/** Records money in (or a refund out) and moves the order on. Call inside a transaction. */
function recordPayment(db: DatabaseSync, orderId: number, p: { method: PaymentMethod; cents: number; receipt: string | null; mpesaRequestId?: number; staffId: number | null }, now: number) {
  if (p.receipt && receiptTaken(db, p.receipt)) return { error: 'duplicate_receipt' as const }
  db.prepare('INSERT INTO payments (order_id, method, amount_cents, receipt, mpesa_request_id, staff_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(orderId, p.method, p.cents, p.receipt, p.mpesaRequestId ?? null, p.staffId, now)
  db.prepare('UPDATE orders SET paid_cents = paid_cents + ?, updated_at = ? WHERE id = ?').run(p.cents, now, orderId)
  db.prepare("INSERT INTO order_events (order_id, kind, amount_cents, note, staff_id, created_at) VALUES (?, 'payment', ?, ?, ?, ?)").run(orderId, p.cents, p.receipt ?? '', p.staffId, now)

  const o = db.prepare('SELECT status, total_cents, paid_cents FROM orders WHERE id = ?').get(orderId) as { status: OrderStatus; total_cents: number; paid_cents: number }
  if (p.cents > 0) {
    if (o.status === 'cancelled') flagReview(db, orderId, 'Money came in for a cancelled order. Refund it or restore the order.', now)
    else if (o.paid_cents > o.total_cents) flagReview(db, orderId, 'Paid more than the order total.', now)
    else if (o.paid_cents === o.total_cents && (o.status === 'awaiting_payment' || o.status === 'placed')) {
      db.prepare("UPDATE orders SET status = 'paid', expires_at = NULL, updated_at = ? WHERE id = ?").run(now, orderId)
      db.prepare("INSERT INTO order_events (order_id, kind, status, created_at) VALUES (?, 'status', 'paid', ?)").run(orderId, now)
    }
  }
  return { ok: true as const }
}

interface RequestRow { id: number; order_id: number; checkout_request_id: string; amount_cents: number; state: string; receipt: string | null; callback_amount_cents: number | null; created_at: number }

/** Sends an M-Pesa prompt for what is still owed on an order to the order's phone number. */
export async function sendPrompt(db: DatabaseSync, mpesa: MpesaClient, orderId: number, now = Date.now()) {
  const o = db.prepare('SELECT id, reference, status, phone, total_cents, paid_cents FROM orders WHERE id = ?').get(orderId) as
    | { id: number; reference: string; status: OrderStatus; phone: string; total_cents: number; paid_cents: number } | undefined
  if (!o) return { error: 'not_found' as const }
  if (o.status !== 'awaiting_payment' || o.paid_cents >= o.total_cents) return { error: 'not_waiting' as const }
  const recent = db.prepare('SELECT COUNT(*) AS n, MAX(created_at) AS last FROM mpesa_requests WHERE order_id = ? AND created_at > ?').get(o.id, now - 10 * 60_000) as { n: number; last: number | null }
  if (recent.n >= MAX_PROMPTS_PER_10_MIN) return { error: 'too_many' as const }
  if (recent.last && recent.last > now - 30_000) return { error: 'too_soon' as const }

  const amount = o.total_cents - o.paid_cents
  let pushed
  try {
    pushed = await mpesa.stkPush({ phone: o.phone, amountCents: amount, reference: o.reference })
  } catch {
    securityLog('mpesa_push_failed', { order: o.id })
    return { error: 'mpesa_unavailable' as const }
  }
  db.prepare("INSERT INTO mpesa_requests (order_id, checkout_request_id, merchant_request_id, phone, amount_cents, state, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)")
    .run(o.id, pushed.checkoutRequestId, pushed.merchantRequestId, o.phone, amount, now, now)
  // Every prompt keeps the order's hold alive for another 30 minutes.
  db.prepare('UPDATE orders SET expires_at = MAX(COALESCE(expires_at, 0), ?), updated_at = ? WHERE id = ?').run(now + HOLD_MPESA_MS, now, o.id)
  return { ok: true as const }
}

/**
 * Asks Safaricom whether a prompt was paid, and records the answer. callbackSaidPaid: the callback
 * reported success, so a query that cannot be completed leaves the money for a person to check.
 */
export async function confirmRequest(db: DatabaseSync, mpesa: MpesaClient, requestId: number, callbackSaidPaid = false) {
  const r = db.prepare('SELECT id, order_id, checkout_request_id, amount_cents, state, receipt, callback_amount_cents, created_at FROM mpesa_requests WHERE id = ?').get(requestId) as RequestRow | undefined
  if (!r || r.state === 'confirmed' || r.state === 'failed') return r?.state ?? 'not_found'

  let result
  try {
    result = await mpesa.stkQuery(r.checkout_request_id)
  } catch {
    securityLog('mpesa_query_failed', { request: r.id })
    if (callbackSaidPaid && r.state === 'pending') {
      transaction(db, () => {
        const now = Date.now()
        db.prepare("UPDATE mpesa_requests SET state = 'unconfirmed', updated_at = ? WHERE id = ? AND state = 'pending'").run(now, r.id)
        flagReview(db, r.order_id, 'M-Pesa said this was paid but we could not confirm it with Safaricom. Check the M-Pesa statement, then press "Check M-Pesa again".', now)
      })
      return 'unconfirmed'
    }
    return r.state
  }

  return transaction(db, () => {
    const now = Date.now()
    const fresh = db.prepare('SELECT state, receipt, callback_amount_cents FROM mpesa_requests WHERE id = ?').get(r.id) as { state: string; receipt: string | null; callback_amount_cents: number | null }
    if (fresh.state === 'confirmed' || fresh.state === 'failed') return fresh.state
    if (result.state === 'pending') return fresh.state
    db.prepare('UPDATE mpesa_requests SET state = ?, result_code = ?, result_desc = ?, updated_at = ? WHERE id = ?')
      .run(result.state === 'paid' ? 'confirmed' : 'failed', result.resultCode, result.resultDesc, now, r.id)
    if (result.state === 'failed') {
      if (callbackSaidPaid) securityLog('mpesa_callback_contradicted', { request: r.id })
      return 'failed'
    }
    // Safaricom confirmed: the amount is the one we asked for in this prompt.
    const recorded = recordPayment(db, r.order_id, { method: 'mpesa_prompt', cents: r.amount_cents, receipt: fresh.receipt, mpesaRequestId: r.id, staffId: null }, now)
    if ('error' in recorded) {
      recordPayment(db, r.order_id, { method: 'mpesa_prompt', cents: r.amount_cents, receipt: null, mpesaRequestId: r.id, staffId: null }, now)
      flagReview(db, r.order_id, 'This M-Pesa receipt number was already recorded on another payment.', now)
    }
    if (fresh.callback_amount_cents !== null && fresh.callback_amount_cents !== r.amount_cents) flagReview(db, r.order_id, 'M-Pesa reported a different amount from the one asked for.', now)
    return 'confirmed'
  })
}

/**
 * A callback from Safaricom (already checked to come through the secret address). The raw body is
 * kept, repeats are ignored, and the result is confirmed by our own query before any money counts.
 */
export async function handleCallback(db: DatabaseSync, mpesa: MpesaClient, raw: string, parsed: ReturnType<typeof parseCallback>) {
  const now = Date.now()
  db.prepare('INSERT INTO mpesa_callbacks (checkout_request_id, body, received_at) VALUES (?, ?, ?)').run(parsed?.checkoutRequestId ?? '', raw.slice(0, 20_000), now)
  if (!parsed) return 'unreadable'
  const r = db.prepare('SELECT id, state FROM mpesa_requests WHERE checkout_request_id = ?').get(parsed.checkoutRequestId) as { id: number; state: string } | undefined
  if (!r) return 'unknown'
  if (r.state !== 'pending') return 'repeat'
  db.prepare('UPDATE mpesa_requests SET receipt = COALESCE(receipt, ?), callback_amount_cents = COALESCE(callback_amount_cents, ?), updated_at = ? WHERE id = ?')
    .run(parsed.receipt, parsed.amountCents, now, r.id)
  return confirmRequest(db, mpesa, r.id, parsed.resultCode === '0')
}

/** "I have paid": checks the latest open prompt on the order with Safaricom. */
export async function checkLatestPrompt(db: DatabaseSync, mpesa: MpesaClient, orderId: number) {
  const r = db.prepare("SELECT id, state FROM mpesa_requests WHERE order_id = ? AND state IN ('pending', 'unconfirmed') ORDER BY id DESC LIMIT 1").get(orderId) as { id: number; state: string } | undefined
  if (!r) return 'none'
  return confirmRequest(db, mpesa, r.id, r.state === 'unconfirmed')
}

// ---------- the customer's view ---------------------------------------------------------------------

interface OrderRow { id: number; reference: string; status: OrderStatus; payment_method: 'mpesa' | 'shop'; customer_name: string; phone: string; total_cents: number; paid_cents: number; needs_review: number; source: string; expires_at: number | null; created_at: number; updated_at: number }
const ORDER_COLUMNS = 'id, reference, status, payment_method, customer_name, phone, total_cents, paid_cents, needs_review, source, expires_at, created_at, updated_at'

const items = (db: DatabaseSync, orderId: number) =>
  (db.prepare('SELECT product_id, name, unit_price_cents, quantity FROM order_items WHERE order_id = ? ORDER BY position').all(orderId) as { product_id: number; name: string; unit_price_cents: number; quantity: number }[])
    .map(i => ({ productId: i.product_id, name: i.name, unitPriceCents: i.unit_price_cents, quantity: i.quantity }))

const latestPrompt = (db: DatabaseSync, orderId: number) => {
  const r = db.prepare('SELECT state, result_code, created_at FROM mpesa_requests WHERE order_id = ? ORDER BY id DESC LIMIT 1').get(orderId) as { state: string; result_code: string; created_at: number } | undefined
  return r ? { state: r.state, cancelled: r.result_code === '1032', at: r.created_at } : null
}

const orderByToken = (db: DatabaseSync, token: string) =>
  /^[A-Za-z0-9_-]{20,64}$/.test(token) ? (db.prepare(`SELECT ${ORDER_COLUMNS} FROM orders WHERE track_hash = ?`).get(sha256(token)) as OrderRow | undefined) ?? null : null

export const orderIdByToken = (db: DatabaseSync, token: string) => orderByToken(db, token)?.id ?? null

/** What a customer sees: no phone number, no staff notes or names, no review flags. */
export function orderForCustomer(db: DatabaseSync, token: string) {
  const o = orderByToken(db, token)
  if (!o) return null
  const events = (db.prepare("SELECT kind, status, amount_cents, created_at FROM order_events WHERE order_id = ? AND kind IN ('created', 'status', 'payment') ORDER BY id").all(o.id) as { kind: string; status: string | null; amount_cents: number | null; created_at: number }[])
    .map(e => ({ kind: e.kind, status: e.status, amountCents: e.amount_cents, at: e.created_at }))
  return {
    reference: o.reference, status: o.status, paymentMethod: o.payment_method, firstName: o.customer_name.split(' ')[0],
    items: items(db, o.id), totalCents: o.total_cents, paidCents: Math.max(0, o.paid_cents),
    phoneEnding: o.phone.slice(-3), expiresAt: o.expires_at, prompt: latestPrompt(db, o.id), events, createdAt: o.created_at
  }
}

export function findOrderIdByReference(db: DatabaseSync, reference: string, phone: string) {
  const normalised = normaliseKenyanPhone(phone)
  if (!normalised || !/^SH-[2-9A-HJKMNP-Z]{6}$/i.test(reference.trim())) return null
  const row = db.prepare('SELECT id FROM orders WHERE reference = ? AND phone = ?').get(reference.trim().toUpperCase(), normalised) as { id: number } | undefined
  return row?.id ?? null
}

export function reissueOrderToken(db: DatabaseSync, id: number) {
  const token = randomToken()
  db.prepare('UPDATE orders SET track_hash = ? WHERE id = ?').run(sha256(token), id)
  return token
}

// ---------- staff -----------------------------------------------------------------------------------

export const orderListQuerySchema = z.strictObject({
  status: z.enum(ORDER_STATUSES).optional(),
  review: z.literal('1').optional(),
  q: z.string().trim().max(40).optional()
})

const toStaffOrder = (o: OrderRow) => ({
  id: o.id, reference: o.reference, status: o.status, paymentMethod: o.payment_method, customerName: o.customer_name, phone: o.phone,
  totalCents: o.total_cents, paidCents: o.paid_cents, needsReview: !!o.needs_review, source: o.source, expiresAt: o.expires_at,
  createdAt: o.created_at, updatedAt: o.updated_at
})

export function listOrders(db: DatabaseSync, query: z.infer<typeof orderListQuerySchema>) {
  const where: string[] = []
  const params: string[] = []
  if (query.status) { where.push('status = ?'); params.push(query.status) }
  if (query.review) where.push('needs_review = 1')
  if (query.q) {
    const like = `%${query.q.replace(/[%_\\]/g, m => `\\${m}`)}%`
    where.push("(reference LIKE ? ESCAPE '\\' OR customer_name LIKE ? ESCAPE '\\' OR phone = ?)")
    params.push(like, like, normaliseKenyanPhone(query.q) ?? '')
  }
  const rows = db.prepare(`SELECT ${ORDER_COLUMNS} FROM orders ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY needs_review DESC, created_at DESC LIMIT 200`).all(...params) as unknown as OrderRow[]
  const counts = Object.fromEntries((db.prepare('SELECT status, COUNT(*) AS n FROM orders GROUP BY status').all() as { status: string; n: number }[]).map(r => [r.status, r.n]))
  const review = (db.prepare('SELECT COUNT(*) AS n FROM orders WHERE needs_review = 1').get() as { n: number }).n
  return { orders: rows.map(toStaffOrder), counts, review }
}

export function orderForStaff(db: DatabaseSync, id: number) {
  const o = db.prepare(`SELECT ${ORDER_COLUMNS} FROM orders WHERE id = ?`).get(id) as OrderRow | undefined
  if (!o) return null
  const events = (db.prepare('SELECT e.kind, e.status, e.amount_cents, e.note, e.created_at, s.username FROM order_events e LEFT JOIN staff s ON s.id = e.staff_id WHERE e.order_id = ? ORDER BY e.id').all(id) as
    { kind: string; status: string | null; amount_cents: number | null; note: string; created_at: number; username: string | null }[])
    .map(e => ({ kind: e.kind, status: e.status, amountCents: e.amount_cents, note: e.note, by: e.username, at: e.created_at }))
  const payments = (db.prepare('SELECT p.method, p.amount_cents, p.receipt, p.created_at, s.username FROM payments p LEFT JOIN staff s ON s.id = p.staff_id WHERE p.order_id = ? ORDER BY p.id').all(id) as
    { method: string; amount_cents: number; receipt: string | null; created_at: number; username: string | null }[])
    .map(p => ({ method: p.method, amountCents: p.amount_cents, receipt: p.receipt, by: p.username, at: p.created_at }))
  const prompts = (db.prepare('SELECT state, amount_cents, result_code, result_desc, receipt, created_at FROM mpesa_requests WHERE order_id = ? ORDER BY id').all(id) as
    { state: string; amount_cents: number; result_code: string; result_desc: string; receipt: string | null; created_at: number }[])
    .map(r => ({ state: r.state, amountCents: r.amount_cents, resultCode: r.result_code, resultDesc: r.result_desc, receipt: r.receipt, at: r.created_at }))
  return { ...toStaffOrder(o), items: items(db, id), events, payments, prompts }
}

const receipt = z.string().trim().toUpperCase().regex(/^[A-Z0-9]{8,12}$/)

export const orderUpdateSchema = z
  .strictObject({
    status: z.enum(['ready', 'collected', 'cancelled']).optional(),
    // Money taken at the counter: cash, or an M-Pesa payment made to the till (with its receipt).
    payment: z.discriminatedUnion('method', [
      z.strictObject({ method: z.literal('cash'), cents: shillings }),
      z.strictObject({ method: z.literal('mpesa_counter'), cents: shillings, receipt })
    ]).optional(),
    // Money given back (admins only). Recorded as a new negative payment.
    refund: z.strictObject({ cents: shillings, receipt: receipt.optional() }).optional(),
    // A person has looked at money that did not add up; the note says what they did.
    reviewed: text(300).pipe(z.string().min(3)).optional(),
    note: text(500).optional()
  })
  .refine(v => v.status || v.payment || v.refund || v.reviewed || (v.note && v.note.length > 0), 'Nothing to change')

export type OrderUpdate = z.infer<typeof orderUpdateSchema>

type UpdateError = 'not_found' | 'cancelled' | 'duplicate_receipt' | 'refund_too_big' | 'closed' | 'not_paid' | 'has_money'

/** Thrown inside the transaction so that a refused change leaves nothing half-written. */
class Refused extends Error {
  constructor(readonly code: UpdateError) { super(code) }
}

export function updateOrder(db: DatabaseSync, id: number, change: OrderUpdate, staffId: number): { error: UpdateError } | { order: NonNullable<ReturnType<typeof orderForStaff>> } {
  try {
    return transaction(db, () => {
      const o = db.prepare('SELECT status FROM orders WHERE id = ?').get(id) as { status: OrderStatus } | undefined
      if (!o) throw new Refused('not_found')
      const now = Date.now()
      const must = (result: { error: 'duplicate_receipt' } | { ok: true }) => {
        if ('error' in result) throw new Refused(result.error)
      }

      if (change.payment) {
        if (o.status === 'cancelled') throw new Refused('cancelled')
        must(recordPayment(db, id, { method: change.payment.method, cents: change.payment.cents, receipt: change.payment.method === 'mpesa_counter' ? change.payment.receipt : null, staffId }, now))
      }
      if (change.refund) {
        const paid = (db.prepare('SELECT paid_cents FROM orders WHERE id = ?').get(id) as { paid_cents: number }).paid_cents
        if (change.refund.cents > paid) throw new Refused('refund_too_big')
        must(recordPayment(db, id, { method: 'refund', cents: -change.refund.cents, receipt: change.refund.receipt ? `R-${change.refund.receipt}` : null, staffId }, now))
      }

      const current = db.prepare('SELECT status, total_cents, paid_cents FROM orders WHERE id = ?').get(id) as { status: OrderStatus; total_cents: number; paid_cents: number }
      if (change.status && change.status !== current.status) {
        if (current.status === 'collected' || current.status === 'cancelled') throw new Refused('closed')
        if (change.status === 'collected' && current.paid_cents < current.total_cents) throw new Refused('not_paid')
        if (change.status === 'cancelled' && current.paid_cents !== 0) throw new Refused('has_money')
        db.prepare('UPDATE orders SET status = ?, expires_at = NULL, updated_at = ? WHERE id = ?').run(change.status, now, id)
        if (change.status === 'cancelled') releaseStock(db, id, staffId, now)
        db.prepare("INSERT INTO order_events (order_id, kind, status, note, staff_id, created_at) VALUES (?, 'status', ?, ?, ?, ?)").run(id, change.status, change.note ?? '', staffId, now)
      } else if (change.note) {
        db.prepare("INSERT INTO order_events (order_id, kind, note, staff_id, created_at) VALUES (?, 'note', ?, ?, ?)").run(id, change.note, staffId, now)
      }
      if (change.reviewed) {
        db.prepare('UPDATE orders SET needs_review = 0, updated_at = ? WHERE id = ?').run(now, id)
        db.prepare("INSERT INTO order_events (order_id, kind, note, staff_id, created_at) VALUES (?, 'reviewed', ?, ?, ?)").run(id, change.reviewed, staffId, now)
      }
      return { order: orderForStaff(db, id)! }
    })
  } catch (err) {
    if (err instanceof Refused) return { error: err.code }
    throw err
  }
}
