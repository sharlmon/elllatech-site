import { defineEventHandler } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { listProductsForStaff } from '../../../utils/shop'

export default defineEventHandler(event => {
  const db = useDb()
  requireStaff(db, event)
  return { products: listProductsForStaff(db) }
})
