import { defineEventHandler, getRouterParam } from 'h3'
import { useDb } from '../../../utils/db'
import { requireStaff } from '../../../utils/auth'
import { repairForStaff } from '../../../utils/repairs'
import { notFound } from '../../../utils/http'

export default defineEventHandler(event => {
  const db = useDb()
  requireStaff(db, event)
  const id = Number(getRouterParam(event, 'id'))
  const repair = Number.isSafeInteger(id) && id > 0 ? repairForStaff(db, id) : null
  if (!repair) throw notFound()
  return repair
})
