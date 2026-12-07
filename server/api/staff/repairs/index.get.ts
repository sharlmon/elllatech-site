import { createError, defineEventHandler, getQuery } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { listRepairs, repairListQuerySchema } from '../../../utils/repairs'

export default defineEventHandler(event => {
  const db = useDb()
  requireStaff(db, event)
  const raw = getQuery(event)
  const parsed = repairListQuerySchema.safeParse({
    status: typeof raw.status === 'string' && raw.status ? raw.status : undefined,
    q: typeof raw.q === 'string' && raw.q ? raw.q : undefined
  })
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid request' })
  return listRepairs(db, parsed.data)
})
