// Public, with the private link: where a carpet wash booking, a repair or a shop order has got to.
import { defineEventHandler, getRouterParam, setHeader } from 'h3'
import { useDb } from '../../utils/db'
import { bookingForCustomer } from '../../utils/bookings'
import { repairForCustomer } from '../../utils/repairs'
import { expireOrders, orderForCustomer } from '../../utils/shop'
import { notFound, rateLimit } from '../../utils/http'

export default defineEventHandler(event => {
  rateLimit(event, 'track', 60, 10 * 60_000)
  setHeader(event, 'cache-control', 'no-store')
  setHeader(event, 'x-robots-tag', 'noindex')
  const db = useDb()
  const token = String(getRouterParam(event, 'token') ?? '')
  const booking = bookingForCustomer(db, token)
  if (booking) return { kind: 'carpet' as const, ...booking }
  const repair = repairForCustomer(db, token)
  if (repair) return { kind: 'repair' as const, ...repair }
  expireOrders(db)
  const order = orderForCustomer(db, token)
  if (order) return { kind: 'order' as const, ...order }
  throw notFound()
})
