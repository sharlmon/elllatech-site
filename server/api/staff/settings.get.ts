import { defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { requireStaff } from '../../utils/auth'
import { getCarpetRates } from '../../utils/bookings'

export default defineEventHandler(event => {
  const db = useDb()
  requireStaff(db, event)
  return getCarpetRates(db)
})
