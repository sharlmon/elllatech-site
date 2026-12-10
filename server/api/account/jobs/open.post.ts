// Signed in: open one of my jobs on its tracking page. This issues a fresh private tracking link
// (the way "lost your link" does), after checking the job belongs to this customer.
import { z } from 'zod'
import { defineEventHandler } from 'h3'
import { useDb } from '../../../utils/db'
import { notFound, rateLimit, readValid } from '../../../utils/http'
import { requireCustomer } from '../../../utils/customers'
import { reissueTrackingToken } from '../../../utils/bookings'
import { reissueRepairToken } from '../../../utils/repairs'
import { reissueOrderToken } from '../../../utils/shop'

const schema = z.strictObject({ kind: z.enum(['carpet', 'repair', 'order']), id: z.number().int().positive() })
const TABLES = { carpet: 'bookings', repair: 'repairs', order: 'orders' } as const

export default defineEventHandler(async event => {
  const db = useDb()
  const me = requireCustomer(db, event)
  rateLimit(event, 'cust-open-job', 60, 10 * 60_000, String(me.id))
  const { kind, id } = await readValid(event, schema)
  const owned = db.prepare(`SELECT 1 FROM ${TABLES[kind]} WHERE id = ? AND customer_id = ?`).get(id, me.id)
  if (!owned) throw notFound()
  const token = kind === 'carpet' ? reissueTrackingToken(db, id) : kind === 'repair' ? reissueRepairToken(db, id) : reissueOrderToken(db, id)
  return { token }
})
