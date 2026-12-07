import { createError, defineEventHandler, getQuery } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { expireOrders, listOrders, orderListQuerySchema } from '../../../utils/shop'

export default defineEventHandler(event => {
  const db = useDb()
  requireStaff(db, event)
  const raw = getQuery(event)
  const pick = (v: unknown) => (typeof v === 'string' && v ? v : undefined)
  const parsed = orderListQuerySchema.safeParse({ status: pick(raw.status), review: pick(raw.review), q: pick(raw.q) })
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid request' })
  expireOrders(db)
  return listOrders(db, parsed.data)
})
