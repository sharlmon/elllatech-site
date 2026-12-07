// Staff record money taken at the counter for this carpet job: cash, or M-Pesa to the till with its
// receipt code. Refunds are for admins. Every payment is kept, with who recorded it.
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { useDb } from '../../../../utils/db'
import { requireStaff } from '../../../../utils/auth'
import { notFound, rateLimit, readValid, securityLog } from '../../../../utils/http'
import { jobPaymentSchema, recordJobPayment } from '../../../../utils/payments'
import { bookingForStaff } from '../../../../utils/bookings'

const MESSAGES = {
  cancelled: 'This job is cancelled. Only a refund can be recorded.',
  refund_too_big: 'The refund is more than was paid.',
  duplicate_receipt: 'That M-Pesa receipt is already recorded.'
} as const

export default defineEventHandler(async event => {
  const db = useDb()
  const staff = requireStaff(db, event)
  rateLimit(event, 'staff-payment', 60, 10 * 60_000, String(staff.id))
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw notFound()
  const input = await readValid(event, jobPaymentSchema)
  if (input.method === 'refund' && staff.role !== 'admin') {
    securityLog('access_denied', { staff: staff.id, path: '/api/staff/bookings payments refund' })
    throw createError({ statusCode: 403, statusMessage: 'Forbidden', data: { message: 'Only an admin can record a refund.' } })
  }
  const result = recordJobPayment(db, { kind: 'carpet', id }, input, staff.id)
  if ('error' in result) {
    if (result.error === 'not_found') throw notFound()
    throw createError({ statusCode: 409, statusMessage: 'Conflict', data: { message: MESSAGES[result.error] } })
  }
  securityLog('job_payment', { staff: staff.id, job: 'carpet', id, method: input.method, cents: input.cents })
  return bookingForStaff(db, id)!
})
