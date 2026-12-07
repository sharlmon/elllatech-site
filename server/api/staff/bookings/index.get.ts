import { createError, defineEventHandler, getQuery } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { listBookings, listQuerySchema } from '../../../utils/bookings'

export default defineEventHandler(event => {
  const db = useDb()
  requireStaff(db, event)
  const raw = getQuery(event)
  const parsed = listQuerySchema.safeParse({
    status: typeof raw.status === 'string' && raw.status ? raw.status : undefined,
    q: typeof raw.q === 'string' && raw.q ? raw.q : undefined
  })
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid request' })
  return listBookings(db, parsed.data)
})
