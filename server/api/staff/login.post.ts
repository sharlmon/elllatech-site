import { z } from 'zod'
import { createError, defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { checkCredentials, startSession } from '../../utils/auth'
import { clientIp, rateLimit, readValid, securityLog } from '../../utils/http'

const schema = z.strictObject({ username: z.string().trim().min(1).max(40), password: z.string().min(1).max(200) })

export default defineEventHandler(async event => {
  rateLimit(event, 'login-ip', 20, 15 * 60_000)
  const { username, password } = await readValid(event, schema)
  rateLimit(event, 'login-user', 5, 5 * 60_000, username.toLowerCase())
  const db = useDb()
  const staff = await checkCredentials(db, username, password)
  if (!staff) {
    securityLog('login_failed', { ip: clientIp(event) })
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized', data: { message: 'Wrong username or password.' } })
  }
  const csrf = startSession(db, event, staff)
  securityLog('login_ok', { staff: staff.id, ip: clientIp(event) })
  return { username: staff.username, role: staff.role, csrf }
})
