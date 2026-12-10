// Public: choose a new password with the link from the reset email. Signs the customer out everywhere.
import { z } from 'zod'
import { createError, defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { rateLimit, readValid, securityLog } from '../../utils/http'
import { CUSTOMER_MIN_PASSWORD, consumeEmailToken, markVerified, setCustomerPassword } from '../../utils/customers'

const schema = z.strictObject({ token: z.string().min(10).max(100), password: z.string().min(CUSTOMER_MIN_PASSWORD).max(200) })

export default defineEventHandler(async event => {
  rateLimit(event, 'cust-reset', 10, 15 * 60_000)
  const { token, password } = await readValid(event, schema)
  const db = useDb()
  const id = consumeEmailToken(db, token, 'reset')
  if (id === null) throw createError({ statusCode: 400, statusMessage: 'Invalid request', data: { message: 'This link has expired or was already used. Ask for a new one.' } })
  await setCustomerPassword(db, id, password)
  markVerified(db, id) // they proved they own the mailbox
  securityLog('customer_password_reset', { customer: id })
  return { ok: true }
})
