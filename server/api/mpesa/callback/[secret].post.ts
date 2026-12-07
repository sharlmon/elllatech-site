// Safaricom's callback after an M-Pesa prompt. Only reachable through the secret address given to
// Safaricom with each prompt; anything else is a plain 404. The body is stored as received, then the
// result is confirmed with our own query to Safaricom before any money counts (see utils/shop.ts).
// The secret is never logged.
import { defineEventHandler, getHeader, getRouterParam, readRawBody } from 'h3'
import { useDb } from '../../../utils/db'
import { notFound, rateLimit, securityLog } from '../../../utils/http'
import { callbackSecretMatches, mpesaConfigFromEnv, parseCallback, useMpesa } from '../../../utils/mpesa'
import { handleCallback } from '../../../utils/shop'

const config = mpesaConfigFromEnv()

export default defineEventHandler(async event => {
  rateLimit(event, 'mpesa-callback', 300, 10 * 60_000)
  const mpesa = useMpesa()
  if (!mpesa || !callbackSecretMatches(config, String(getRouterParam(event, 'secret') ?? ''))) {
    securityLog('mpesa_callback_rejected', {})
    throw notFound()
  }
  if (Number(getHeader(event, 'content-length') ?? 0) > 20_000) throw notFound()
  const raw = (await readRawBody(event, 'utf8')) ?? ''
  if (raw.length > 20_000) throw notFound()
  let body: unknown = null
  try {
    body = JSON.parse(raw)
  } catch {
    body = null
  }
  // Answer Safaricom straight away; the confirming query runs after.
  handleCallback(useDb(), mpesa, raw, parseCallback(body))
    .then(outcome => securityLog('mpesa_callback', { outcome }))
    .catch(() => securityLog('mpesa_callback_failed', {}))
  return { ResultCode: 0, ResultDesc: 'Accepted' }
})
