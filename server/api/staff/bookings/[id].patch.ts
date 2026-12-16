// Staff change a booking's status, set the final price, or add a note. All recorded with who did it.
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { updateBooking, updateSchema } from '../../../utils/bookings'
import { notFound, rateLimit, readValid, securityLog } from '../../../utils/http'
import { MoneyHeld } from '../../../utils/payments'
import { jobSnapshot, notifyChange } from '../../../utils/notify'

export default defineEventHandler(async event => {
  const db = useDb()
  const staff = requireStaff(db, event)
  rateLimit(event, 'staff-update', 120, 10 * 60_000, String(staff.id))
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw notFound()
  const change = await readValid(event, updateSchema)
  const before = jobSnapshot(db, 'carpet', id)
  let booking
  try {
    booking = updateBooking(db, id, change, staff.id)
  } catch (err) {
    if (err instanceof MoneyHeld) throw createError({ statusCode: 409, statusMessage: 'Conflict', data: { message: 'This booking has money in it. Record the refund first, then cancel.' } })
    throw err
  }
  if (!booking) throw notFound()
  notifyChange(db, 'carpet', id, before)
  securityLog('booking_updated', { staff: staff.id, booking: id, status: change.status, price: change.finalPriceCents !== undefined })
  return booking
})
