// Ends the customer's session.
import { defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { endCustomerSession, requireCustomer } from '../../utils/customers'

export default defineEventHandler(event => {
  const db = useDb()
  requireCustomer(db, event)
  endCustomerSession(db, event)
  return { ok: true }
})
