// Public: a customer books a carpet wash. Returns the reference and the private tracking link token.
import { defineEventHandler, setResponseStatus } from 'h3'
import { useDb } from '../utils/db'
import { bookingInputSchema, createBooking } from '../utils/bookings'
import { rateLimit, readValid, securityLog } from '../utils/http'
import { attachToCustomer, requireCustomer } from '../utils/customers'

export default defineEventHandler(async event => {
  rateLimit(event, 'booking', 5, 10 * 60_000)
  const db = useDb()
  const customer = requireCustomer(db, event)
  const input = await readValid(event, bookingInputSchema)
  const booking = createBooking(db, input)
  attachToCustomer(db, 'bookings', booking.id, customer.id)
  securityLog('booking_created', { id: booking.id, source: input.source ?? '' })
  setResponseStatus(event, 201)
  return { reference: booking.reference, token: booking.token, estimateCents: booking.estimateCents }
})
