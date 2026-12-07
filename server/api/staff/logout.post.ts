import { defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { endSession, requireStaff } from '../../utils/auth'
import { securityLog } from '../../utils/http'

export default defineEventHandler(event => {
  const db = useDb()
  const staff = requireStaff(db, event)
  endSession(db, event)
  securityLog('logout', { staff: staff.id })
  return { ok: true }
})
