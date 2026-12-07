// Admins add a product to the shop.
import { defineEventHandler, setResponseStatus } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { rateLimit, readValid, securityLog } from '../../../utils/http'
import { createProduct, productInputSchema } from '../../../utils/shop'

export default defineEventHandler(async event => {
  const db = useDb()
  const staff = requireStaff(db, event, 'admin')
  rateLimit(event, 'staff-update', 120, 10 * 60_000, String(staff.id))
  const input = await readValid(event, productInputSchema)
  const product = createProduct(db, input, staff.id)
  securityLog('product_created', { staff: staff.id, product: product.id })
  setResponseStatus(event, 201)
  return product
})
