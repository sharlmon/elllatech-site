// Admins: every shop payment in a period as a CSV file, for the accountant. Logged, rate limited,
// never cached.
import { createError, defineEventHandler, getQuery, setHeader } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { rateLimit, securityLog } from '../../../utils/http'
import { paymentsCsv, reportRangeSchema } from '../../../utils/reports'

export default defineEventHandler(event => {
  const db = useDb()
  const staff = requireStaff(db, event, 'admin')
  rateLimit(event, 'staff-export', 10, 10 * 60_000, String(staff.id))
  const q = getQuery(event)
  const parsed = reportRangeSchema.safeParse({ from: q.from, to: q.to })
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid request' })
  securityLog('payments_exported', { staff: staff.id, from: parsed.data.from, to: parsed.data.to })
  setHeader(event, 'content-type', 'text/csv; charset=utf-8')
  setHeader(event, 'content-disposition', `attachment; filename="elllatech-payments-${parsed.data.from}-to-${parsed.data.to}.csv"`)
  setHeader(event, 'cache-control', 'no-store')
  return '﻿' + paymentsCsv(db, parsed.data)
})
