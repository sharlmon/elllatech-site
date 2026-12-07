// Money taken at the counter for carpet washes and repairs (the shop's own payments are in shop.ts).
// Same rules as the shop: whole shillings, an M-Pesa receipt code is required and counts only once
// anywhere in the business, refunds are new negative rows, nothing is ever edited.
import type { DatabaseSync } from 'node:sqlite'
import { z } from 'zod'
import { transaction } from './db'

export type Job = { kind: 'carpet' | 'repair'; id: number }

/** Thrown when a job holding money would be cancelled. The transaction rolls back. */
export class MoneyHeld extends Error {
  constructor() { super('money_held') }
}

/** True when a receipt code is already recorded anywhere: shop payments or job payments. */
export function receiptTaken(db: DatabaseSync, receipt: string) {
  return !!db.prepare('SELECT 1 FROM payments WHERE receipt = ? UNION ALL SELECT 1 FROM job_payments WHERE receipt = ? LIMIT 1').get(receipt, receipt)
}

const shillings = z.number().int().min(100).max(50_000_000).refine(c => c % 100 === 0, 'Whole shillings only')
const receipt = z.string().trim().toUpperCase().regex(/^[A-Z0-9]{8,12}$/)

export const jobPaymentSchema = z.discriminatedUnion('method', [
  z.strictObject({ method: z.literal('cash'), cents: shillings }),
  z.strictObject({ method: z.literal('mpesa_counter'), cents: shillings, receipt }),
  // Money given back (admins only, checked by the route).
  z.strictObject({ method: z.literal('refund'), cents: shillings, receipt: receipt.optional() })
])

export type JobPaymentInput = z.infer<typeof jobPaymentSchema>

const table = (job: Job) => (job.kind === 'carpet' ? { jobs: 'bookings', column: 'booking_id' } : { jobs: 'repairs', column: 'repair_id' }) as const

export function recordJobPayment(db: DatabaseSync, job: Job, input: JobPaymentInput, staffId: number) {
  const { jobs, column } = table(job)
  return transaction(db, () => {
    const row = db.prepare(`SELECT status, paid_cents FROM ${jobs} WHERE id = ?`).get(job.id) as { status: string; paid_cents: number } | undefined
    if (!row) return { error: 'not_found' as const }
    if (row.status === 'cancelled' && input.method !== 'refund') return { error: 'cancelled' as const }
    if (input.method === 'refund' && input.cents > row.paid_cents) return { error: 'refund_too_big' as const }
    const code = input.method === 'cash' ? null : input.receipt ? (input.method === 'refund' ? `R-${input.receipt}` : input.receipt) : null
    if (code && receiptTaken(db, code)) return { error: 'duplicate_receipt' as const }
    const cents = input.method === 'refund' ? -input.cents : input.cents
    const now = Date.now()
    db.prepare(`INSERT INTO job_payments (${column}, method, amount_cents, receipt, staff_id, created_at) VALUES (?, ?, ?, ?, ?, ?)`).run(job.id, input.method, cents, code, staffId, now)
    db.prepare(`UPDATE ${jobs} SET paid_cents = paid_cents + ?, updated_at = ? WHERE id = ?`).run(cents, now, job.id)
    return { paidCents: row.paid_cents + cents }
  })
}

/** A job's payments, oldest first, with who recorded each. */
export function jobPayments(db: DatabaseSync, job: Job) {
  const { column } = table(job)
  return (db.prepare(`SELECT p.method, p.amount_cents, p.receipt, p.created_at, s.username FROM job_payments p JOIN staff s ON s.id = p.staff_id WHERE p.${column} = ? ORDER BY p.id`).all(job.id) as
    { method: string; amount_cents: number; receipt: string | null; created_at: number; username: string }[])
    .map(p => ({ method: p.method, amountCents: p.amount_cents, receipt: p.receipt, by: p.username, at: p.created_at }))
}
