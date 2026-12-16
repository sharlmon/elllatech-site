// Staff move a repair along, send a quote, record the customer's answer given in person, set the
// final price, or add a note. All recorded with who did it.
import { createError, defineEventHandler, getRouterParam } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { repairUpdateSchema, updateRepair } from '../../../utils/repairs'
import { notFound, rateLimit, readValid, securityLog } from '../../../utils/http'
import { MoneyHeld } from '../../../utils/payments'
import { jobSnapshot, notifyChange } from '../../../utils/notify'

export default defineEventHandler(async event => {
  const db = useDb()
  const staff = requireStaff(db, event)
  rateLimit(event, 'staff-update', 120, 10 * 60_000, String(staff.id))
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw notFound()
  const change = await readValid(event, repairUpdateSchema)
  const before = jobSnapshot(db, 'repair', id)
  let result
  try {
    result = updateRepair(db, id, change, staff.id)
  } catch (err) {
    if (err instanceof MoneyHeld) throw createError({ statusCode: 409, statusMessage: 'Conflict', data: { message: 'This repair has money in it. Record the refund first, then cancel.' } })
    throw err
  }
  if ('error' in result) {
    if (result.error === 'not_found') throw notFound()
    throw createError({ statusCode: 409, statusMessage: 'Conflict', data: { message: 'Send a quote before recording the answer.' } })
  }
  notifyChange(db, 'repair', id, before)
  securityLog('repair_updated', { staff: staff.id, repair: id, status: change.status, quote: change.quote !== undefined, response: change.quoteResponse })
  return result.repair
})
