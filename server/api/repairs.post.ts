// Public: a customer books a device repair. Returns the reference and the private tracking link token.
import { defineEventHandler, setResponseStatus } from 'h3'
import { useDb } from '../utils/db'
import { createRepair, repairInputSchema } from '../utils/repairs'
import { rateLimit, readValid, securityLog } from '../utils/http'
import { attachToCustomer, requireCustomer } from '../utils/customers'

export default defineEventHandler(async event => {
  rateLimit(event, 'repair', 5, 10 * 60_000)
  const db = useDb()
  const customer = requireCustomer(db, event)
  const input = await readValid(event, repairInputSchema)
  const repair = createRepair(db, input)
  attachToCustomer(db, 'repairs', repair.id, customer.id)
  securityLog('repair_created', { id: repair.id, source: input.source ?? '' })
  setResponseStatus(event, 201)
  return { reference: repair.reference, token: repair.token }
})
