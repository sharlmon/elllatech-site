import { beforeEach, describe, expect, it } from 'vitest'
import type { DatabaseSync } from 'node:sqlite'
import { openDb } from '../server/utils/db'
import { callbackSecretMatches, darajaTimestamp, mpesaConfigFromEnv, parseCallback, type MpesaClient, type QueryResult } from '../server/utils/mpesa'
import {
  checkLatestPrompt, createOrder, createProduct, expireOrders, findOrderIdByReference, handleCallback, listOrders, listShopProducts,
  orderForCustomer, orderForStaff, orderInputSchema, orderUpdateSchema, productForStaff, sendPrompt, updateOrder as rawUpdateOrder, updateProduct, HOLD_MPESA_MS
} from '../server/utils/shop'

let db: DatabaseSync
let staffId: number
let charger: number
let cable: number

/** A pretend Safaricom: records prompts, answers queries from a script. */
function fakeMpesa() {
  const pushes: { phone: string; amountCents: number; reference: string }[] = []
  let n = 0
  const state = { query: { state: 'paid', resultCode: '0', resultDesc: 'ok' } as QueryResult | 'throw', pushFails: false }
  const client: MpesaClient = {
    async stkPush(input) {
      if (state.pushFails) throw new Error('down')
      pushes.push(input)
      n++
      return { checkoutRequestId: `ws_CO_${n}`, merchantRequestId: `m${n}` }
    },
    async stkQuery() {
      if (state.query === 'throw') throw new Error('timeout')
      return state.query
    }
  }
  return { client, pushes, state }
}

const callback = (checkout: string, resultCode = 0, amount = 1500, receipt = 'SKA1B2C3D4') => {
  const body = {
    Body: {
      stkCallback: {
        MerchantRequestID: 'm1', CheckoutRequestID: checkout, ResultCode: resultCode, ResultDesc: resultCode === 0 ? 'Processed' : 'Cancelled',
        ...(resultCode === 0 ? { CallbackMetadata: { Item: [{ Name: 'Amount', Value: amount }, { Name: 'MpesaReceiptNumber', Value: receipt }, { Name: 'PhoneNumber', Value: 254722000111 }] } } : {})
      }
    }
  }
  return { raw: JSON.stringify(body), parsed: parseCallback(body) }
}

beforeEach(() => {
  db = openDb(':memory:')
  staffId = Number(db.prepare("INSERT INTO staff (username, password_hash, role, created_at) VALUES ('wanjiru', 'x', 'admin', 0)").run().lastInsertRowid)
  charger = createProduct(db, { name: 'Fast charger 20W', category: 'chargers', priceCents: 120000, stock: 5 }, staffId).id
  cable = createProduct(db, { name: 'USB-C cable 1m', category: 'cables', priceCents: 30000, stock: 2 }, staffId).id
})

const order = (over: Record<string, unknown> = {}) => {
  const r = createOrder(db, orderInputSchema.parse({ name: 'Brian Kamau', phone: '0722 000 111', paymentMethod: 'mpesa', items: [{ productId: charger, quantity: 1 }, { productId: cable, quantity: 1 }], ...over }))
  if ('error' in r) throw new Error('order refused')
  return r
}
/** Staff changes go through the same validation as the API. */
const updateOrder = (id: number, change: Record<string, unknown>, by: number) => rawUpdateOrder(db, id, orderUpdateSchema.parse(change), by)
const statusOf = (id: number) => orderForStaff(db, id)!.status
const stockOf = (id: number) => productForStaff(db, id)!.stock

describe('products', () => {
  it('only takes whole-shilling prices and never lets stock go below zero', () => {
    expect(() => createProduct(db, { name: 'Odd', category: 'other', priceCents: 12345 }, staffId)).toThrow()
    expect(updateProduct(db, cable, { stock: { change: -3, reason: 'adjust' } }, staffId)).toEqual({ error: 'negative_stock' })
    expect(updateProduct(db, cable, { stock: { change: 4, reason: 'restock' } }, staffId)).toMatchObject({ product: { stock: 6 } })
    expect(() => db.exec('DELETE FROM stock_movements')).toThrow(/append-only/)
  })

  it('shows shoppers only active products, with stock capped at 10', () => {
    updateProduct(db, charger, { stock: { change: 50, reason: 'restock' } }, staffId)
    updateProduct(db, cable, { active: false }, staffId)
    expect(listShopProducts(db)).toEqual([expect.objectContaining({ id: charger, available: 10, priceCents: 120000 })])
  })
})

describe('placing an order', () => {
  it('uses database prices, holds the stock and gives an SH reference', () => {
    const o = order()
    expect(o.reference).toMatch(/^SH-[2-9A-HJKMNP-Z]{6}$/)
    expect(o.totalCents).toBe(150000)
    expect(stockOf(charger)).toBe(4)
    expect(stockOf(cable)).toBe(1)
    expect(statusOf(o.id)).toBe('awaiting_payment')
  })

  it('refuses items that are out of stock or off sale, and holds nothing', () => {
    const r = createOrder(db, orderInputSchema.parse({ name: 'Brian Kamau', phone: '0722000111', paymentMethod: 'shop', items: [{ productId: cable, quantity: 3 }, { productId: charger, quantity: 1 }, { productId: 999, quantity: 1 }] }))
    expect(r).toEqual({ error: 'unavailable', problems: [{ productId: cable, available: 2 }, { productId: 999, available: 0 }] })
    expect(stockOf(charger)).toBe(5)
  })

  it('rejects bad input: prices from the browser, bad phones, filled honeypots', () => {
    const base = { name: 'Brian', phone: '0722000111', paymentMethod: 'mpesa', items: [{ productId: 1, quantity: 1 }] }
    expect(orderInputSchema.safeParse(base).success).toBe(true)
    expect(orderInputSchema.safeParse({ ...base, items: [{ productId: 1, quantity: 1, priceCents: 1 }] }).success).toBe(false)
    expect(orderInputSchema.safeParse({ ...base, phone: '123' }).success).toBe(false)
    expect(orderInputSchema.safeParse({ ...base, website: 'x' }).success).toBe(false)
    expect(orderInputSchema.safeParse({ ...base, items: [{ productId: 1, quantity: 21 }] }).success).toBe(false)
  })

  it('cancels unpaid orders when the hold runs out and puts the stock back', () => {
    const o = order()
    expect(expireOrders(db, Date.now() + HOLD_MPESA_MS - 1000)).toBe(0)
    expireOrders(db, Date.now() + HOLD_MPESA_MS + 1000)
    expect(statusOf(o.id)).toBe('cancelled')
    expect(stockOf(charger)).toBe(5)
  })
})

describe('M-Pesa payment', () => {
  it('sends a prompt for the amount owed to the order phone, and limits repeats', async () => {
    const m = fakeMpesa()
    const o = order()
    expect(await sendPrompt(db, m.client, o.id)).toEqual({ ok: true })
    expect(m.pushes).toEqual([{ phone: '+254722000111', amountCents: 150000, reference: o.reference }])
    expect(await sendPrompt(db, m.client, o.id)).toEqual({ error: 'too_soon' })
  })

  it('marks the order paid only after Safaricom confirms it, and only once', async () => {
    const m = fakeMpesa()
    const o = order()
    await sendPrompt(db, m.client, o.id)
    const cb = callback('ws_CO_1')
    expect(await handleCallback(db, m.client, cb.raw, cb.parsed)).toBe('confirmed')
    expect(orderForStaff(db, o.id)).toMatchObject({ status: 'paid', paidCents: 150000, needsReview: false, payments: [{ method: 'mpesa_prompt', receipt: 'SKA1B2C3D4' }] })
    // The same callback again is ignored.
    expect(await handleCallback(db, m.client, cb.raw, cb.parsed)).toBe('repeat')
    expect(orderForStaff(db, o.id)!.paidCents).toBe(150000)
    expect(db.prepare('SELECT COUNT(*) AS n FROM mpesa_callbacks').get()).toEqual({ n: 2 })
  })

  it('ignores a callback claiming payment when Safaricom says it was not paid', async () => {
    const m = fakeMpesa()
    const o = order()
    await sendPrompt(db, m.client, o.id)
    m.state.query = { state: 'failed', resultCode: '1032', resultDesc: 'Request cancelled by user' }
    const cb = callback('ws_CO_1')
    expect(await handleCallback(db, m.client, cb.raw, cb.parsed)).toBe('failed')
    expect(orderForStaff(db, o.id)).toMatchObject({ status: 'awaiting_payment', paidCents: 0 })
    expect(orderForCustomer(db, o.token)!.prompt).toMatchObject({ state: 'failed', cancelled: true })
  })

  it('leaves a payment it cannot confirm for a person, then settles it when Safaricom answers', async () => {
    const m = fakeMpesa()
    const o = order()
    await sendPrompt(db, m.client, o.id)
    m.state.query = 'throw'
    const cb = callback('ws_CO_1')
    expect(await handleCallback(db, m.client, cb.raw, cb.parsed)).toBe('unconfirmed')
    expect(orderForStaff(db, o.id)).toMatchObject({ status: 'awaiting_payment', paidCents: 0, needsReview: true })
    // It is not cancelled when the hold runs out: the money may be real.
    expireOrders(db, Date.now() + HOLD_MPESA_MS * 3)
    expect(statusOf(o.id)).toBe('awaiting_payment')
    m.state.query = { state: 'paid', resultCode: '0', resultDesc: 'ok' }
    expect(await checkLatestPrompt(db, m.client, o.id)).toBe('confirmed')
    expect(orderForStaff(db, o.id)).toMatchObject({ status: 'paid', paidCents: 150000 })
  })

  it('flags money for a cancelled order, and amounts that differ from the prompt', async () => {
    const m = fakeMpesa()
    const o = order()
    await sendPrompt(db, m.client, o.id)
    updateOrder(o.id, { status: 'cancelled' }, staffId)
    const cb = callback('ws_CO_1', 0, 10)
    await handleCallback(db, m.client, cb.raw, cb.parsed)
    const s = orderForStaff(db, o.id)!
    expect(s).toMatchObject({ status: 'cancelled', paidCents: 150000, needsReview: true })
    expect(s.events.filter(e => e.kind === 'review')).toHaveLength(2)
  })

  it('does not record a prompt Safaricom could not send', async () => {
    const m = fakeMpesa()
    m.state.pushFails = true
    const o = order()
    expect(await sendPrompt(db, m.client, o.id)).toEqual({ error: 'mpesa_unavailable' })
    expect(orderForStaff(db, o.id)!.prompts).toHaveLength(0)
  })

  it('reads callbacks defensively and checks the secret in constant time', () => {
    expect(parseCallback({})).toBeNull()
    expect(parseCallback({ Body: { stkCallback: { CheckoutRequestID: 'x', ResultCode: 0, CallbackMetadata: { Item: [{ Name: 'MpesaReceiptNumber', Value: '<script>' }] } } } })).toMatchObject({ receipt: null, amountCents: null })
    const env = { MPESA_CONSUMER_KEY: 'k', MPESA_CONSUMER_SECRET: 's', MPESA_SHORTCODE: '174379', MPESA_PASSKEY: 'p', MPESA_CALLBACK_BASE: 'https://example.co.ke', MPESA_CALLBACK_SECRET: 'a'.repeat(40) }
    const config = mpesaConfigFromEnv(env)!
    expect(config.baseUrl).toBe('https://sandbox.safaricom.co.ke')
    expect(mpesaConfigFromEnv({ ...env, MPESA_CALLBACK_SECRET: 'short' })).toBeNull()
    expect(mpesaConfigFromEnv({ ...env, MPESA_CALLBACK_BASE: 'http://example.co.ke' })).toBeNull()
    expect(callbackSecretMatches(config, 'a'.repeat(40))).toBe(true)
    expect(callbackSecretMatches(config, 'b'.repeat(40))).toBe(false)
    expect(callbackSecretMatches(null, '')).toBe(false)
    expect(darajaTimestamp(new Date('2026-12-08T21:30:05Z'))).toBe('20261209003005')
  })
})

describe('staff and the counter', () => {
  it('takes cash at the counter, then lets the order be collected', () => {
    const o = order({ paymentMethod: 'shop' })
    expect(statusOf(o.id)).toBe('placed')
    expect(updateOrder(o.id, { status: 'collected' }, staffId)).toEqual({ error: 'not_paid' })
    expect(updateOrder(o.id, { payment: { method: 'cash', cents: 150000 }, status: 'collected' }, staffId)).toMatchObject({ order: { status: 'collected', paidCents: 150000 } })
  })

  it('rolls back the whole change when part of it is refused', () => {
    const o = order({ paymentMethod: 'shop' })
    updateOrder(o.id, { payment: { method: 'mpesa_counter', cents: 100000, receipt: 'SKA0000001' } }, staffId)
    // The same receipt cannot count twice, and nothing else in that change happens.
    expect(updateOrder(o.id, { payment: { method: 'mpesa_counter', cents: 50000, receipt: 'ska0000001' }, note: 'second half' }, staffId)).toEqual({ error: 'duplicate_receipt' })
    // Cash recorded, but cancelling is refused while money is held: the cash is not kept either.
    expect(updateOrder(o.id, { payment: { method: 'cash', cents: 50000 }, status: 'cancelled' }, staffId)).toEqual({ error: 'has_money' })
    expect(orderForStaff(db, o.id)!.paidCents).toBe(100000)
  })

  it('refunds as a new negative payment, then allows cancelling and restocks', () => {
    const o = order({ paymentMethod: 'shop' })
    updateOrder(o.id, { payment: { method: 'cash', cents: 150000 } }, staffId)
    expect(updateOrder(o.id, { refund: { cents: 200000 } }, staffId)).toEqual({ error: 'refund_too_big' })
    expect(updateOrder(o.id, { refund: { cents: 150000 }, status: 'cancelled' }, staffId)).toMatchObject({ order: { status: 'cancelled', paidCents: 0 } })
    expect(stockOf(charger)).toBe(5)
    expect(() => db.exec('UPDATE payments SET amount_cents = 1')).toThrow(/append-only/)
    expect(() => db.exec('DELETE FROM order_events')).toThrow(/append-only/)
  })

  it('clears a review only with a note saying what was done', () => {
    const o = order()
    db.prepare('UPDATE orders SET needs_review = 1 WHERE id = ?').run(o.id)
    expect(listOrders(db, { review: '1' }).orders.map(x => x.id)).toEqual([o.id])
    updateOrder(o.id, { reviewed: 'Checked the statement, no money came in' }, staffId)
    expect(listOrders(db, { review: '1' }).orders).toHaveLength(0)
  })

  it('shows the customer their order without the phone number or staff details', () => {
    const o = order({ paymentMethod: 'shop' })
    updateOrder(o.id, { note: 'Customer is a regular' }, staffId)
    const view = orderForCustomer(db, o.token)!
    expect(view).toMatchObject({ reference: o.reference, firstName: 'Brian', totalCents: 150000, phoneEnding: '111' })
    const json = JSON.stringify(view)
    expect(json).not.toContain('+254722000111')
    expect(json).not.toContain('regular')
    expect(json).not.toContain('wanjiru')
    expect(orderForCustomer(db, 'not-a-real-token-at-all-xyz')).toBeNull()
    expect(findOrderIdByReference(db, o.reference.toLowerCase(), '0722 000 111')).toBe(o.id)
    expect(findOrderIdByReference(db, o.reference, '0700000000')).toBeNull()
  })
})
