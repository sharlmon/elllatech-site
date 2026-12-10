// Signed in: email the confirmation link again.
import { defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { rateLimit } from '../../utils/http'
import { createEmailToken, requireCustomer } from '../../utils/customers'
import { sendMail, verifyMail } from '../../utils/mailer'

export default defineEventHandler(async event => {
  const db = useDb()
  const customer = requireCustomer(db, event)
  rateLimit(event, 'cust-resend', 3, 60 * 60_000, String(customer.id))
  if (!customer.verified) await sendMail({ to: customer.email, ...verifyMail(customer.name, createEmailToken(db, customer.id, 'verify')) })
  return { ok: true }
})
