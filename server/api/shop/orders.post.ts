import { submitJob } from '../../utils/submissions'
// Public: place an order for collection at the shop. Prices and stock come from the database. With
// M-Pesa, the payment prompt goes straight to the customer's phone; if it cannot be sent, the order
// still stands and the tracking page offers to send it again.
import { createError, defineEventHandler, getHeader, setResponseStatus } from 'h3'
import { useDb } from '../../utils/db'
import { rateLimit, readValid, securityLog } from '../../utils/http'
import { requireCustomer } from '../../utils/customers'
import { notifyReceived } from '../../utils/notify'
import { useMpesa } from '../../utils/mpesa'
import { createOrder, expireOrders, orderInputSchema, sendPrompt } from '../../utils/shop'

export default defineEventHandler(async event => {
  const db = useDb()
  const customer = requireCustomer(db, event)
  rateLimit(event, 'shop-order', 5, 10 * 60_000)
  const input = await readValid(event, orderInputSchema)
  const mpesa = useMpesa()
  if (input.paymentMethod === 'mpesa' && !mpesa) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid request', data: { message: 'M-Pesa is not available right now. Choose to pay at the shop.', fields: { paymentMethod: 'M-Pesa is not available right now.' } } })
  }
  expireOrders(db)
  const order = submitJob(db, customer.id, 'orders', input, getHeader(event, 'idempotency-key'), token => {
    const result = createOrder(db, input, Date.now(), token)
    if ('error' in result) {
      throw createError({ statusCode: 409, statusMessage: 'Conflict', data: { message: 'Some items are no longer available in that number. Check your order.', problems: result.problems } })
    }
    return result
  })
  if (!order.replay) {
    securityLog('order_created', { id: order.id, method: input.paymentMethod, source: input.source ?? '' })
    notifyReceived(db, 'order', order.id, order.token)
  }
  const prompt = !order.replay && input.paymentMethod === 'mpesa' && mpesa ? await sendPrompt(db, mpesa, order.id) : null
  setResponseStatus(event, 201)
  return { reference: order.reference, token: order.token, promptSent: prompt !== null && 'ok' in prompt }
})
