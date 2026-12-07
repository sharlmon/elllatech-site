// Public: what the shop has on sale, and whether M-Pesa prompts are available.
import { defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { rateLimit } from '../../utils/http'
import { useMpesa } from '../../utils/mpesa'
import { expireOrders, listShopProducts } from '../../utils/shop'

export default defineEventHandler(event => {
  rateLimit(event, 'shop-products', 120, 10 * 60_000)
  const db = useDb()
  expireOrders(db)
  return { products: listShopProducts(db), mpesa: useMpesa() !== null }
})
