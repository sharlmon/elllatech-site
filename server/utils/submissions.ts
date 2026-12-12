import type { DatabaseSync } from 'node:sqlite'
import { createHmac } from 'node:crypto'
import { createError } from 'h3'
import { transaction } from './db'
import { attachToCustomer } from './customers'
import { randomToken, sha256 } from './tokens'

type Kind = 'bookings' | 'repairs' | 'orders'
type Job = { id: number; reference: string; token: string; estimateCents?: number | null }

// The client holds a random key. A separate server nonce makes the tracking link
// unpredictable even with that key. Neither key nor tracking token is stored.
function trackingToken(key: string, nonce: string) {
  return createHmac('sha256', key).update(nonce).digest('base64url').slice(0, 32)
}

export function submitJob(db: DatabaseSync, customer: number, kind: Kind, input: unknown,
  key: string | undefined, create: (token: string) => Job) {
  if (key !== undefined && !/^[0-9a-f]{64}$/.test(key)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid submission key' })
  }
  return transaction(db, () => {
    // Older clients still receive atomic ownership, without replay support.
    const digest = key && sha256(key)
    const fingerprint = sha256(JSON.stringify(input))
    if (digest && key) {
      const row = db.prepare('SELECT * FROM submissions WHERE customer_id=? AND kind=? AND key_hash=?')
        .get(customer, kind, digest)
      if (row) {
        const token = trackingToken(key, String(row.nonce))
        const id = Number(row.job_id)
        const owned = db.prepare(`SELECT reference FROM ${kind} WHERE id=? AND customer_id=? AND track_hash=?`)
          .get(id, customer, sha256(token))
        if (!owned || row.input_hash !== fingerprint) {
          throw createError({ statusCode: 409, statusMessage: 'Conflict', data: { message: 'Check your existing request in Account before submitting again.' } })
        }
        return { id, reference: String(owned.reference), token, estimateCents: row.estimate_cents as number | null, replay: true }
      }
    }
    const nonce = randomToken()
    const job = create(key ? trackingToken(key, nonce) : randomToken())
    attachToCustomer(db, kind, job.id, customer)
    if (digest) {
      db.prepare(`INSERT INTO submissions (customer_id, kind, key_hash, input_hash, nonce, job_id, estimate_cents)
                  VALUES (?, ?, ?, ?, ?, ?, ?)`)
        .run(customer, kind, digest, fingerprint, nonce, job.id, job.estimateCents ?? null)
    }
    return { ...job, replay: false }
  })
}
