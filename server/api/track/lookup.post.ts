// Public: a customer who lost the tracking link gives the reference and their phone number. A new
// link is issued (the old one stops working). Tightly rate limited, and a miss says nothing about why.
// CW- references are carpet wash bookings, RP- references are repairs, SH- references are shop orders.
import { z } from 'zod'
import { createError, defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { findBookingIdByReference, reissueTrackingToken } from '../../utils/bookings'
import { findRepairIdByReference, reissueRepairToken } from '../../utils/repairs'
import { findOrderIdByReference, reissueOrderToken } from '../../utils/shop'
import { rateLimit, readValid, securityLog } from '../../utils/http'

const schema = z.strictObject({ reference: z.string().max(20), phone: z.string().max(20) })

export default defineEventHandler(async event => {
  rateLimit(event, 'track-lookup', 5, 15 * 60_000)
  const { reference, phone } = await readValid(event, schema)
  const db = useDb()
  if (/^\s*rp-/i.test(reference)) {
    const id = findRepairIdByReference(db, reference, phone)
    if (id) return { token: reissueRepairToken(db, id) }
  } else if (/^\s*sh-/i.test(reference)) {
    const id = findOrderIdByReference(db, reference, phone)
    if (id) return { token: reissueOrderToken(db, id) }
  } else {
    const id = findBookingIdByReference(db, reference, phone)
    if (id) return { token: reissueTrackingToken(db, id) }
  }
  securityLog('track_lookup_failed', {})
  throw createError({ statusCode: 404, statusMessage: 'Not found', data: { message: 'We could not find a booking with that reference and phone number.' } })
})
