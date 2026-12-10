// Public: sign in with email and password.
import { z } from 'zod'
import { createError, defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { clientIp, rateLimit, readValid, securityLog } from '../../utils/http'
import { checkCustomerCredentials, startCustomerSession } from '../../utils/customers'

const schema = z.strictObject({ email: z.string().trim().max(254), password: z.string().min(1).max(200) })

export default defineEventHandler(async event => {
  rateLimit(event, 'cust-login-ip', 20, 15 * 60_000)
  const { email, password } = await readValid(event, schema)
  rateLimit(event, 'cust-login-user', 5, 5 * 60_000, email.toLowerCase())
  const db = useDb()
  const customer = await checkCustomerCredentials(db, email, password)
  if (!customer) {
    securityLog('customer_login_failed', { ip: clientIp(event) })
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized', data: { message: 'Wrong email or password. If you signed up with Google, use the Google button.' } })
  }
  const csrf = startCustomerSession(db, event, customer)
  securityLog('customer_login_ok', { customer: customer.id, ip: clientIp(event) })
  return { customer, csrf }
})
