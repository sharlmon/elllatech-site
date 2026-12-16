// Staff move an order along, take money at the counter, clear a review, or add a note. Refunds are
// for admins. Everything is recorded with who did it.
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { notFound, rateLimit, readValid, securityLog } from '../../../utils/http'
import { orderUpdateSchema, updateOrder } from '../../../utils/shop'
import { jobSnapshot, notifyChange } from '../../../utils/notify'

const MESSAGES = {
  cancelled: 'This order is cancelled. Restore it before taking money, or refund what came in.',
  duplicate_receipt: 'That M-Pesa receipt is already recorded.',
  refund_too_big: 'The refund is more than was paid.',
  closed: 'This order is already collected or cancelled.',
  not_paid: 'Take the full payment before marking it collected.',
  has_money: 'Refund the money first, then cancel.'
} as const

export default defineEventHandler(async event => {
  const db = useDb()
  const staff = requireStaff(db, event)
  rateLimit(event, 'staff-update', 120, 10 * 60_000, String(staff.id))
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw notFound()
  const change = await readValid(event, orderUpdateSchema)
  if (change.refund && staff.role !== 'admin') {
    securityLog('access_denied', { staff: staff.id, path: '/api/staff/orders refund' })
    throw createError({ statusCode: 403, statusMessage: 'Forbidden', data: { message: 'Only an admin can record a refund.' } })
  }
  const before = jobSnapshot(db, 'order', id)
  const result = updateOrder(db, id, change, staff.id)
  if ('error' in result) {
    if (result.error === 'not_found') throw notFound()
    throw createError({ statusCode: 409, statusMessage: 'Conflict', data: { message: MESSAGES[result.error] } })
  }
  notifyChange(db, 'order', id, before)
  securityLog('order_updated', { staff: staff.id, order: id, status: change.status, payment: change.payment?.cents, refund: change.refund?.cents, reviewed: !!change.reviewed })
  return result.order
})
