// Public: make a customer account with an email and password, and sign in. A confirmation link is
// emailed; the account works straight away, so a slow email never blocks someone at the counter.
import { z } from 'zod'
import { createError, defineEventHandler, setResponseStatus } from 'h3'
import { useDb } from '../../utils/db'
import { clientIp, rateLimit, readValid, securityLog } from '../../utils/http'
import { CUSTOMER_MIN_PASSWORD, createEmailToken, registerCustomer, startCustomerSession } from '../../utils/customers'
import { mailConfigured, sendMail, verifyMail } from '../../utils/mailer'
import { normaliseKenyanPhone } from '../../utils/tokens'

const schema = z.strictObject({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().max(254).email(),
  password: z.string().min(CUSTOMER_MIN_PASSWORD).max(200),
  phone: z.string().trim().max(20).optional().transform(v => (v ? v : undefined)).refine(v => v === undefined || normaliseKenyanPhone(v) !== null, { message: 'Enter a Kenyan mobile number such as 0712 345 678.' })
})

export default defineEventHandler(async event => {
  rateLimit(event, 'register-ip', 10, 60 * 60_000)
  const input = await readValid(event, schema)
  const db = useDb()
  const customer = await registerCustomer(db, { name: input.name, email: input.email, password: input.password, phone: input.phone ? normaliseKenyanPhone(input.phone) : null })
  if (!customer) {
    throw createError({ statusCode: 409, statusMessage: 'Conflict', data: { message: 'There is already an account with that email. Try signing in, or reset your password.' } })
  }
  if (mailConfigured()) void sendMail({ to: customer.email, ...verifyMail(customer.name, createEmailToken(db, customer.id, 'verify')) })
  const csrf = startCustomerSession(db, event, customer)
  securityLog('customer_registered', { customer: customer.id, ip: clientIp(event) })
  setResponseStatus(event, 201)
  return { customer, csrf }
})
