// Public, with the private link: where a booking has got to.
import { defineEventHandler, getRouterParam, setHeader } from 'h3'
import { useDb } from '../../utils/db'
import { bookingForCustomer } from '../../utils/bookings'
import { notFound, rateLimit } from '../../utils/http'

export default defineEventHandler(event => {
  rateLimit(event, 'track', 60, 10 * 60_000)
  setHeader(event, 'cache-control', 'no-store')
  setHeader(event, 'x-robots-tag', 'noindex')
  const booking = bookingForCustomer(useDb(), String(getRouterParam(event, 'token') ?? ''))
  if (!booking) throw notFound()
  return booking
})
