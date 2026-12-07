// Public: the current carpet wash prices, so the booking form can preview an estimate.
import { defineEventHandler, setHeader } from 'h3'
import { useDb } from '../../utils/db'
import { getCarpetRates } from '../../utils/bookings'

export default defineEventHandler(event => {
  setHeader(event, 'cache-control', 'no-store')
  return getCarpetRates(useDb())
})
