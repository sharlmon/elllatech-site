// Admins: the business report for a period of whole Nairobi days (?from=YYYY-MM-DD&to=YYYY-MM-DD).
import { createError, defineEventHandler, getQuery } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { rateLimit } from '../../../utils/http'
import { businessReport, reportRangeSchema } from '../../../utils/reports'

export default defineEventHandler(event => {
  const db = useDb()
  const staff = requireStaff(db, event, 'admin')
  rateLimit(event, 'staff-report', 60, 10 * 60_000, String(staff.id))
  const q = getQuery(event)
  const parsed = reportRangeSchema.safeParse({ from: q.from, to: q.to })
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid request', data: { message: 'Choose a period of real dates, up to a year.' } })
  return businessReport(db, parsed.data)
})
