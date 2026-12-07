// M-Pesa Express (STK push) through Safaricom's Daraja API: send a payment prompt to a customer's
// phone, and ask Safaricom whether a prompt was paid. Only these two calls; no money ever leaves.
// Configured from the environment; when anything is missing the shop offers "pay at the shop" only.
import { timingSafeEqual } from 'node:crypto'

export interface MpesaConfig {
  baseUrl: string
  consumerKey: string
  consumerSecret: string
  /** The business short code used for the password (paybill number, or the store number of a till). */
  shortCode: string
  passkey: string
  /** Who receives the money: the paybill number, or the till number for Buy Goods. */
  partyB: string
  transactionType: 'CustomerPayBillOnline' | 'CustomerBuyGoodsOnline'
  /** Public https address of this site, for example https://elllatech.co.ke */
  callbackBase: string
  /** Long random value in the callback address, so only Safaricom (who was given it) can call it. */
  callbackSecret: string
}

export type QueryResult =
  | { state: 'paid'; resultCode: string; resultDesc: string }
  | { state: 'failed'; resultCode: string; resultDesc: string }
  | { state: 'pending'; resultCode: string; resultDesc: string }

export interface MpesaClient {
  stkPush(input: { phone: string; amountCents: number; reference: string }): Promise<{ checkoutRequestId: string; merchantRequestId: string }>
  stkQuery(checkoutRequestId: string): Promise<QueryResult>
}

export function mpesaConfigFromEnv(env: NodeJS.ProcessEnv = process.env): MpesaConfig | null {
  const c = {
    baseUrl: env.MPESA_ENV === 'production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke',
    consumerKey: env.MPESA_CONSUMER_KEY ?? '',
    consumerSecret: env.MPESA_CONSUMER_SECRET ?? '',
    shortCode: env.MPESA_SHORTCODE ?? '',
    passkey: env.MPESA_PASSKEY ?? '',
    partyB: env.MPESA_PARTY_B || env.MPESA_SHORTCODE || '',
    transactionType: env.MPESA_TRANSACTION_TYPE === 'CustomerBuyGoodsOnline' ? 'CustomerBuyGoodsOnline' as const : 'CustomerPayBillOnline' as const,
    callbackBase: (env.MPESA_CALLBACK_BASE ?? '').replace(/\/+$/, ''),
    callbackSecret: env.MPESA_CALLBACK_SECRET ?? ''
  }
  const complete = c.consumerKey && c.consumerSecret && /^\d{5,7}$/.test(c.shortCode) && c.passkey && /^\d{5,7}$/.test(c.partyB) &&
    /^https:\/\/[^/]+/.test(c.callbackBase) && c.callbackSecret.length >= 32
  return complete ? c : null
}

/** Constant-time check of the secret in the callback address. */
export function callbackSecretMatches(config: MpesaConfig | null, given: string) {
  if (!config) return false
  const a = Buffer.from(given)
  const b = Buffer.from(config.callbackSecret)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Daraja wants the time as YYYYMMDDHHmmss in Kenyan time. */
export const darajaTimestamp = (now = new Date()) => new Date(now.getTime() + 3 * 3600_000).toISOString().replace(/\D/g, '').slice(0, 14)

/** Safaricom's codes for a prompt that is still open on the customer's phone. */
const STILL_PROCESSING = new Set(['500.001.1001'])

export function createMpesaClient(config: MpesaConfig, fetchImpl: typeof fetch = fetch): MpesaClient {
  let token: { value: string; until: number } | null = null

  async function call(path: string, init: RequestInit) {
    const res = await fetchImpl(`${config.baseUrl}${path}`, { ...init, signal: AbortSignal.timeout(15_000) })
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>
    return { ok: res.ok, body }
  }

  async function accessToken() {
    if (token && token.until > Date.now()) return token.value
    const basic = Buffer.from(`${config.consumerKey}:${config.consumerSecret}`).toString('base64')
    const { ok, body } = await call('/oauth/v1/generate?grant_type=client_credentials', { headers: { authorization: `Basic ${basic}` } })
    if (!ok || typeof body.access_token !== 'string') throw new Error('mpesa_auth_failed')
    // Tokens last an hour; renew a little early.
    token = { value: body.access_token, until: Date.now() + 50 * 60_000 }
    return token.value
  }

  async function post(path: string, payload: Record<string, unknown>) {
    const bearer = await accessToken()
    return call(path, { method: 'POST', headers: { authorization: `Bearer ${bearer}`, 'content-type': 'application/json' }, body: JSON.stringify(payload) })
  }

  const password = (timestamp: string) => Buffer.from(`${config.shortCode}${config.passkey}${timestamp}`).toString('base64')

  return {
    async stkPush({ phone, amountCents, reference }) {
      if (amountCents % 100 !== 0) throw new Error('mpesa_whole_shillings_only')
      const timestamp = darajaTimestamp()
      const msisdn = phone.replace(/^\+/, '')
      const { ok, body } = await post('/mpesa/stkpush/v1/processrequest', {
        BusinessShortCode: config.shortCode,
        Password: password(timestamp),
        Timestamp: timestamp,
        TransactionType: config.transactionType,
        Amount: amountCents / 100,
        PartyA: msisdn,
        PartyB: config.partyB,
        PhoneNumber: msisdn,
        CallBackURL: `${config.callbackBase}/api/mpesa/callback/${config.callbackSecret}`,
        AccountReference: reference.slice(0, 12),
        TransactionDesc: 'ELLLATECH order'
      })
      if (!ok || String(body.ResponseCode) !== '0' || typeof body.CheckoutRequestID !== 'string') throw new Error('mpesa_push_failed')
      return { checkoutRequestId: body.CheckoutRequestID, merchantRequestId: String(body.MerchantRequestID ?? '') }
    },

    async stkQuery(checkoutRequestId) {
      const timestamp = darajaTimestamp()
      const { ok, body } = await post('/mpesa/stkpushquery/v1/query', {
        BusinessShortCode: config.shortCode,
        Password: password(timestamp),
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId
      })
      const errorCode = String(body.errorCode ?? '')
      if (STILL_PROCESSING.has(errorCode)) return { state: 'pending', resultCode: errorCode, resultDesc: 'Still waiting for the customer' }
      if (!ok || body.ResultCode === undefined) throw new Error('mpesa_query_failed')
      const resultCode = String(body.ResultCode)
      const resultDesc = String(body.ResultDesc ?? '').slice(0, 200)
      return resultCode === '0' ? { state: 'paid', resultCode, resultDesc } : { state: 'failed', resultCode, resultDesc }
    }
  }
}

let client: MpesaClient | null | undefined

/** The live client, or null when M-Pesa is not configured. Tests replace it with setMpesaClient. */
export function useMpesa(): MpesaClient | null {
  if (client === undefined) {
    const config = mpesaConfigFromEnv()
    client = config ? createMpesaClient(config) : null
  }
  return client
}

export function setMpesaClient(value: MpesaClient | null | undefined) {
  client = value
}

/** What a Safaricom callback says, read defensively: anything missing comes back empty. */
export function parseCallback(body: unknown) {
  const cb = (body as { Body?: { stkCallback?: Record<string, unknown> } } | null)?.Body?.stkCallback
  if (!cb || typeof cb.CheckoutRequestID !== 'string' || cb.CheckoutRequestID.length > 100) return null
  const items = ((cb.CallbackMetadata as { Item?: { Name?: unknown; Value?: unknown }[] } | undefined)?.Item ?? [])
  const item = (name: string) => items.find(i => i?.Name === name)?.Value
  const amount = Number(item('Amount'))
  const receipt = item('MpesaReceiptNumber')
  return {
    checkoutRequestId: cb.CheckoutRequestID,
    resultCode: String(cb.ResultCode ?? ''),
    resultDesc: String(cb.ResultDesc ?? '').slice(0, 200),
    amountCents: Number.isFinite(amount) && amount > 0 ? Math.round(amount * 100) : null,
    receipt: typeof receipt === 'string' && /^[A-Z0-9]{8,12}$/.test(receipt) ? receipt : null
  }
}
