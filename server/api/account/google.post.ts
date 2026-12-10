// Public: sign in or sign up with Google. The browser sends the ID token Google gave it; we check it here.
import { z } from 'zod'
import { createError, defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { clientIp, rateLimit, readValid, securityLog } from '../../utils/http'
import { customerFromGoogle, startCustomerSession } from '../../utils/customers'
import { verifyGoogleIdToken } from '../../utils/google'

const schema = z.strictObject({ credential: z.string().min(20).max(4096) })

export default defineEventHandler(async event => {
  rateLimit(event, 'cust-google', 20, 15 * 60_000)
  const { credential } = await readValid(event, schema)
  const identity = await verifyGoogleIdToken(credential, process.env.NUXT_PUBLIC_GOOGLE_CLIENT_ID ?? '')
  const db = useDb()
  const customer = identity ? customerFromGoogle(db, identity) : null
  if (!customer) {
    securityLog('customer_google_failed', { ip: clientIp(event) })
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized', data: { message: 'We could not sign you in with Google. Please try again, or use your email and password.' } })
  }
  const csrf = startCustomerSession(db, event, customer)
  securityLog('customer_google_ok', { customer: customer.id, ip: clientIp(event) })
  return { customer, csrf }
})
