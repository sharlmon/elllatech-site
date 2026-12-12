// Public: ask for a password reset link. The answer is the same whether or not the email has an
// account, so this cannot be used to find out who is a customer.
import { z } from 'zod'
import { defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { rateLimit, readValid } from '../../utils/http'
import { createEmailToken, customerByEmail } from '../../utils/customers'
import { mailConfigured, resetMail, sendMail } from '../../utils/mailer'

const schema = z.strictObject({ email: z.string().trim().max(254) })

export default defineEventHandler(async event => {
  rateLimit(event, 'cust-forgot-ip', 10, 60 * 60_000)
  const { email } = await readValid(event, schema)
  rateLimit(event, 'cust-forgot-user', 3, 60 * 60_000, email.toLowerCase())
  if (!mailConfigured()) return { available: false }
  const db = useDb()
  const customer = customerByEmail(db, email)
  if (customer) void sendMail({ to: customer.email, ...resetMail(customer.name, createEmailToken(db, customer.id, 'reset')) })
  return { available: true }
})
