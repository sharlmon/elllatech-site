import { defineEventHandler, getRouterParam } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { notFound } from '../../../utils/http'
import { orderForStaff } from '../../../utils/shop'

export default defineEventHandler(event => {
  const db = useDb()
  requireStaff(db, event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw notFound()
  const order = orderForStaff(db, id)
  if (!order) throw notFound()
  return order
})
