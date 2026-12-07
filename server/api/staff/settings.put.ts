// Admins set the carpet wash prices. New bookings use them; existing bookings keep their estimate.
import { defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { requireStaff } from '../../utils/auth'
import { getCarpetRates, ratesSchema, setCarpetRates } from '../../utils/bookings'
import { readValid, securityLog } from '../../utils/http'

export default defineEventHandler(async event => {
  const db = useDb()
  const staff = requireStaff(db, event, 'admin')
  const rates = await readValid(event, ratesSchema)
  setCarpetRates(db, rates, staff.id)
  securityLog('prices_changed', { staff: staff.id, rate: rates.rateCentsPerSqft, min: rates.minChargeCents, pickup: rates.pickupFeeCents })
  return getCarpetRates(db)
})
