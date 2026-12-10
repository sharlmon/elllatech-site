// Public: the link in the confirmation email.
import { z } from 'zod'
import { createError, defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { rateLimit, readValid } from '../../utils/http'
import { consumeEmailToken, markVerified } from '../../utils/customers'

const schema = z.strictObject({ token: z.string().min(10).max(100) })

export default defineEventHandler(async event => {
  rateLimit(event, 'cust-verify', 20, 15 * 60_000)
  const { token } = await readValid(event, schema)
  const db = useDb()
  const id = consumeEmailToken(db, token, 'verify')
  if (id === null) throw createError({ statusCode: 400, statusMessage: 'Invalid request', data: { message: 'This link has expired or was already used. Sign in and ask for a new one.' } })
  markVerified(db, id)
  return { ok: true }
})
