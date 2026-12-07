// Public, with the private link: "I have paid". Asks Safaricom about the latest prompt on the order.
import { defineEventHandler, getRouterParam } from 'h3'
import { useDb } from '../../../utils/db'
import { notFound, rateLimit } from '../../../utils/http'
import { useMpesa } from '../../../utils/mpesa'
import { checkLatestPrompt, orderForCustomer, orderIdByToken } from '../../../utils/shop'

export default defineEventHandler(async event => {
  rateLimit(event, 'order-check', 10, 10 * 60_000)
  const db = useDb()
  const token = String(getRouterParam(event, 'token') ?? '')
  const id = orderIdByToken(db, token)
  if (!id) throw notFound()
  const mpesa = useMpesa()
  if (mpesa) await checkLatestPrompt(db, mpesa, id)
  return { kind: 'order' as const, ...orderForCustomer(db, token)! }
})
