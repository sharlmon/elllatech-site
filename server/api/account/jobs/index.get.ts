// Signed in: my carpet washes, repairs and shop orders, newest first.
import { defineEventHandler, setHeader } from 'h3'
import { useDb } from '../../../utils/db'
import { requireCustomer } from '../../../utils/customers'

interface Row { id: number; reference: string; status: string; created_at: number }

export default defineEventHandler(event => {
  setHeader(event, 'cache-control', 'no-store')
  const db = useDb()
  const me = requireCustomer(db, event)
  const pick = (kind: 'carpet' | 'repair' | 'order', table: string) =>
    (db.prepare(`SELECT id, reference, status, created_at FROM ${table} WHERE customer_id = ? ORDER BY created_at DESC LIMIT 50`).all(me.id) as unknown as Row[])
      .map(r => ({ kind, id: r.id, reference: r.reference, status: r.status, createdAt: r.created_at }))
  const jobs = [...pick('carpet', 'bookings'), ...pick('repair', 'repairs'), ...pick('order', 'orders')].sort((a, b) => b.createdAt - a.createdAt)
  return { jobs }
})
