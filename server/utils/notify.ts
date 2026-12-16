// The emails about jobs: "we have your request", "your quote or price is ready", "ready to collect",
// and a short alert to the shop for new work.
//
// Rules: a customer is only written to at an address they have confirmed (or Google has), so nobody
// can use a booking to send mail to a stranger. Nothing a visitor typed goes into a message apart
// from a plain first name. The shop alert carries no customer details: staff open the job to see them.
// Sending happens in the background and never fails or slows the request.
import type { DatabaseSync } from 'node:sqlite'
import { formatKes } from './pricing'
import { mailConfigured, plainFirstName, sendMail } from './mailer'

export type JobKind = 'carpet' | 'repair' | 'order'
const TABLES = { carpet: 'bookings', repair: 'repairs', order: 'orders' } as const
const WHAT = { carpet: 'carpet wash request', repair: 'repair request', order: 'shop order' } as const
const STAFF_PAGE = { carpet: 'bookings', repair: 'repairs', order: 'orders' } as const
const SIGN = 'ELLLATECH Horizon Limited'

const site = () => (process.env.NUXT_PUBLIC_SITE_URL ?? '').replace(/\/$/, '')

interface Snapshot { reference: string; status: string; quoteCents: number | null; finalPriceCents: number | null }

export function jobSnapshot(db: DatabaseSync, kind: JobKind, id: number): Snapshot | null {
  const extra = kind === 'repair' ? 'quote_cents, final_price_cents' : kind === 'carpet' ? 'NULL AS quote_cents, final_price_cents' : 'NULL AS quote_cents, NULL AS final_price_cents'
  const r = db.prepare(`SELECT reference, status, ${extra} FROM ${TABLES[kind]} WHERE id = ?`).get(id) as
    | { reference: string; status: string; quote_cents: number | null; final_price_cents: number | null } | undefined
  return r ? { reference: r.reference, status: r.status, quoteCents: r.quote_cents, finalPriceCents: r.final_price_cents } : null
}

function owner(db: DatabaseSync, kind: JobKind, id: number) {
  return db.prepare(
    `SELECT c.email, c.name FROM ${TABLES[kind]} j JOIN customers c ON c.id = j.customer_id
     WHERE j.id = ? AND c.active = 1 AND c.email_verified_at IS NOT NULL`
  ).get(id) as { email: string; name: string } | undefined
}

function toOwner(db: DatabaseSync, kind: JobKind, id: number, subject: string, lines: string[]) {
  const who = owner(db, kind, id)
  if (who) void sendMail({ to: who.email, subject, text: [`Hello ${plainFirstName(who.name)},`, ...lines, SIGN].join('\n\n') })
}

function toShop(subject: string, lines: string[]) {
  const to = process.env.MAIL_STAFF
  if (to) void sendMail({ to, subject, text: lines.join('\n\n') })
}

/** A new booking, repair or order: confirm it to the customer and tell the shop. */
export function notifyReceived(db: DatabaseSync, kind: JobKind, id: number, token: string) {
  if (!mailConfigured()) return
  const job = jobSnapshot(db, kind, id)
  if (!job) return
  toOwner(db, kind, id, `We have your ${WHAT[kind]} ${job.reference}`, [
    `We have your ${WHAT[kind]}. Your reference is ${job.reference}.`,
    `Follow it here. Keep this link to yourself:\n${site()}/track/${token}/`
  ])
  toShop(`New ${WHAT[kind]} ${job.reference}`, [`A new ${WHAT[kind]} has come in: ${job.reference}.`, `${site()}/staff/${STAFF_PAGE[kind]}/${id}/`])
}

/** After staff change a job: write to the customer only when there is something for them to do or know. */
export function notifyChange(db: DatabaseSync, kind: JobKind, id: number, before: Snapshot | null) {
  if (!mailConfigured() || !before) return
  const now = jobSnapshot(db, kind, id)
  if (!now) return
  const account = `${site()}/account/`
  if (now.status === 'ready' && before.status !== 'ready') {
    toOwner(db, kind, id, `${now.reference} is ready`, [`Good news: your ${WHAT[kind]} ${now.reference} is ready.`, `See the details in your account:\n${account}`])
  } else if (now.status === 'quoted' && now.quoteCents !== null && (now.quoteCents !== before.quoteCents || before.status !== 'quoted')) {
    toOwner(db, kind, id, `Your quote for ${now.reference}`, [`Your quote for ${now.reference} is ${formatKes(now.quoteCents)}.`, `Sign in to read it and approve or decline:\n${account}`])
  } else if (kind === 'carpet' && now.finalPriceCents !== null && now.finalPriceCents !== before.finalPriceCents && now.status !== 'cancelled') {
    toOwner(db, kind, id, `The price for ${now.reference}`, [`The price for your ${WHAT[kind]} ${now.reference} is ${formatKes(now.finalPriceCents)}.`, `See it in your account:\n${account}`])
  }
}

/** The customer answered a repair quote: tell the shop, so the work can start. */
export function notifyQuoteAnswer(db: DatabaseSync, id: number, decision: 'approved' | 'declined') {
  if (!mailConfigured()) return
  const job = jobSnapshot(db, 'repair', id)
  if (job) toShop(`Quote ${decision}: ${job.reference}`, [`The customer ${decision} the quote for ${job.reference}.`, `${site()}/staff/repairs/${id}/`])
}
