import { submitJob } from '../utils/submissions'
// Public: a customer books a device repair. Returns the reference and the private tracking link token.
import { defineEventHandler, getHeader, setResponseStatus } from 'h3'
import { useDb } from '../utils/db'
import { createRepair, repairInputSchema } from '../utils/repairs'
import { rateLimit, readValid, securityLog } from '../utils/http'
import { requireCustomer } from '../utils/customers'
import { notifyReceived } from '../utils/notify'

export default defineEventHandler(async event => {
  rateLimit(event, 'repair', 5, 10 * 60_000)
  const db = useDb()
  const customer = requireCustomer(db, event)
  const input = await readValid(event, repairInputSchema)
  const repair = submitJob(db, customer.id, 'repairs', input, getHeader(event, 'idempotency-key'), token => createRepair(db, input, token))
  if (!repair.replay) {
    securityLog('repair_created', { id: repair.id, source: input.source ?? '' })
    notifyReceived(db, 'repair', repair.id, repair.token)
  }
  setResponseStatus(event, 201)
  return { reference: repair.reference, token: repair.token }
})
