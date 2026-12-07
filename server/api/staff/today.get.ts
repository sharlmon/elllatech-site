// Staff: what needs doing now across carpets, repairs and the shop, and today's takings.
import { defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { requireStaff } from '../../utils/auth'
import { todayOverview } from '../../utils/reports'
import { expireOrders } from '../../utils/shop'

export default defineEventHandler(event => {
  const db = useDb()
  requireStaff(db, event)
  expireOrders(db)
  return todayOverview(db)
})
