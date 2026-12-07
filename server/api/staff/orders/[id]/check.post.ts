// Staff ask Safaricom again about the latest M-Pesa prompt on an order.
import { defineEventHandler, getRouterParam } from 'h3'
import { useDb } from '../../../../utils/db'
import { requireStaff } from '../../../../utils/auth'
import { notFound, rateLimit } from '../../../../utils/http'
import { useMpesa } from '../../../../utils/mpesa'
import { checkLatestPrompt, orderForStaff } from '../../../../utils/shop'

export default defineEventHandler(async event => {
  const db = useDb()
  const staff = requireStaff(db, event)
  rateLimit(event, 'staff-mpesa-check', 30, 10 * 60_000, String(staff.id))
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0 || !orderForStaff(db, id)) throw notFound()
  const mpesa = useMpesa()
  const outcome = mpesa ? await checkLatestPrompt(db, mpesa, id) : 'not_configured'
  return { outcome, order: orderForStaff(db, id)! }
})
