import { submitJob } from '../utils/submissions'
// Public: a customer books a carpet wash. Returns the reference and the private tracking link token.
import { defineEventHandler, getHeader, setResponseStatus } from 'h3'
import { useDb } from '../utils/db'
import { bookingInputSchema, createBooking } from '../utils/bookings'
import { rateLimit, readValid, securityLog } from '../utils/http'
import { requireCustomer } from '../utils/customers'
import { notifyReceived } from '../utils/notify'

export default defineEventHandler(async event => {
  rateLimit(event, 'booking', 5, 10 * 60_000)
  const db = useDb()
  const customer = requireCustomer(db, event)
  const input = await readValid(event, bookingInputSchema)
  const booking = submitJob(db, customer.id, 'bookings', input, getHeader(event, 'idempotency-key'), token => createBooking(db, input, token))
  if (!booking.replay) {
    securityLog('booking_created', { id: booking.id, source: input.source ?? '' })
    notifyReceived(db, 'carpet', booking.id, booking.token)
  }
  setResponseStatus(event, 201)
  return { reference: booking.reference, token: booking.token, estimateCents: booking.estimateCents }
})
