// Public, with the private link: send the M-Pesa prompt (again) to the phone number on the order.
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { useDb } from '../../../utils/db'
import { notFound, rateLimit } from '../../../utils/http'
import { useMpesa } from '../../../utils/mpesa'
import { orderForCustomer, orderIdByToken, sendPrompt } from '../../../utils/shop'

const MESSAGES = {
  not_waiting: [409, 'This order is not waiting for an M-Pesa payment.'],
  too_many: [429, 'We have sent a few prompts already. Wait 10 minutes, or pay at the shop.'],
  too_soon: [429, 'A prompt was just sent. Check your phone, or try again in half a minute.'],
  mpesa_unavailable: [503, 'M-Pesa did not answer. Try again in a moment, or pay at the shop.']
} as const

export default defineEventHandler(async event => {
  rateLimit(event, 'order-pay', 6, 10 * 60_000)
  const db = useDb()
  const token = String(getRouterParam(event, 'token') ?? '')
  const id = orderIdByToken(db, token)
  const mpesa = useMpesa()
  if (!id || !mpesa) throw notFound()
  const result = await sendPrompt(db, mpesa, id)
  if ('error' in result) {
    if (result.error === 'not_found') throw notFound()
    const [statusCode, message] = MESSAGES[result.error]
    throw createError({ statusCode, statusMessage: 'Not sent', data: { message } })
  }
  return { kind: 'order' as const, ...orderForCustomer(db, token)! }
})
