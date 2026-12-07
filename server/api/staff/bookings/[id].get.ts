import { defineEventHandler, getRouterParam } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { bookingForStaff } from '../../../utils/bookings'
import { notFound } from '../../../utils/http'

export default defineEventHandler(event => {
  const db = useDb()
  requireStaff(db, event)
  const id = Number(getRouterParam(event, 'id'))
  const booking = Number.isSafeInteger(id) && id > 0 ? bookingForStaff(db, id) : null
  if (!booking) throw notFound()
  return booking
})
