// Who is signed in, and the CSRF token the dashboard sends with every change.
import { createError, defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { currentStaff } from '../../utils/auth'

export default defineEventHandler(event => {
  const staff = currentStaff(useDb(), event)
  if (!staff) throw createError({ statusCode: 401, statusMessage: 'Sign in required' })
  return { username: staff.username, role: staff.role, csrf: staff.csrf }
})
