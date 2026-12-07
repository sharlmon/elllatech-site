// Any staff member can record stock arriving (restock). Prices, names, hiding a product and count
// corrections are for admins.
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { notFound, rateLimit, readValid, securityLog } from '../../../utils/http'
import { productUpdateSchema, updateProduct } from '../../../utils/shop'

export default defineEventHandler(async event => {
  const db = useDb()
  const staff = requireStaff(db, event)
  rateLimit(event, 'staff-update', 120, 10 * 60_000, String(staff.id))
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw notFound()
  const change = await readValid(event, productUpdateSchema)
  const restockOnly = Object.keys(change).every(k => k === 'stock') && change.stock?.reason === 'restock' && change.stock.change > 0
  if (!restockOnly && staff.role !== 'admin') {
    securityLog('access_denied', { staff: staff.id, path: '/api/staff/products' })
    throw createError({ statusCode: 403, statusMessage: 'Forbidden', data: { message: 'Only an admin can change prices or product details.' } })
  }
  const result = updateProduct(db, id, change, staff.id)
  if ('error' in result) {
    if (result.error === 'not_found') throw notFound()
    throw createError({ statusCode: 409, statusMessage: 'Conflict', data: { message: 'Stock cannot go below zero.' } })
  }
  securityLog('product_updated', { staff: staff.id, product: id, price: change.priceCents !== undefined, stock: change.stock?.change })
  return result.product
})
