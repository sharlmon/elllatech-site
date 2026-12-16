// Customer accounts: sign up, sign in (email and password, or Google), sessions and one-time email
// links. Mirrors the staff sign-in (utils/auth.ts): the cookie holds a random id and the database
// only its hash; the cookie is HttpOnly, SameSite=Strict and Secure in production; every change
// needs the session's CSRF token in X-CSRF-Token. Customers stay signed in for 30 days.
import type { DatabaseSync } from 'node:sqlite'
import type { H3Event } from 'h3'
import { createError, deleteCookie, getCookie, getHeader, setCookie } from 'h3'
import { timingSafeEqual } from 'node:crypto'
import { DUMMY_HASH, hashPassword, verifyPassword } from './password'
import { randomToken, sha256 } from './tokens'
import { clientIp, securityLog } from './http'

export const CUSTOMER_COOKIE = process.env.NODE_ENV === 'production' ? '__Host-elt_cust' : 'elt_cust'
export const CUSTOMER_MIN_PASSWORD = 10
const SESSION_MS = 30 * 24 * 3600_000
const MAX_FAILURES = 8
const LOCK_MS = 15 * 60_000
const VERIFY_MS = 3 * 24 * 3600_000
const RESET_MS = 60 * 60_000

export interface Customer { id: number; email: string; name: string; phone: string | null; verified: boolean; hasPassword: boolean; google: boolean }

interface CustomerRow {
  id: number; email: string; name: string; phone: string | null; password_hash: string | null; google_sub: string | null
  email_verified_at: number | null; active: number; failed_logins: number; locked_until: number | null
}

const publicCustomer = (r: CustomerRow): Customer => ({
  id: r.id, email: r.email, name: r.name, phone: r.phone, verified: r.email_verified_at !== null, hasPassword: r.password_hash !== null, google: r.google_sub !== null
})

export const normaliseEmail = (email: string) => email.trim().toLowerCase()

const byEmail = (db: DatabaseSync, email: string) => db.prepare('SELECT * FROM customers WHERE email = ?').get(normaliseEmail(email)) as CustomerRow | undefined

/** Creates an account with a password. Returns null when the email already has an account. */
export async function registerCustomer(db: DatabaseSync, input: { name: string; email: string; password: string; phone?: string | null }): Promise<Customer | null> {
  if (byEmail(db, input.email)) return null
  const hash = await hashPassword(input.password, CUSTOMER_MIN_PASSWORD)
  const now = Date.now()
  try {
    const id = Number(db.prepare('INSERT INTO customers (email, name, phone, password_hash, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?)').run(normaliseEmail(input.email), input.name, input.phone ?? null, hash, now, now).lastInsertRowid)
    return publicCustomer(db.prepare('SELECT * FROM customers WHERE id = ?').get(id) as CustomerRow)
  } catch {
    return null // lost a race with another sign-up for the same email
  }
}

/** Checks an email and password. Same answer, and about the same time, for every kind of failure. */
export async function checkCustomerCredentials(db: DatabaseSync, email: string, password: string): Promise<Customer | null> {
  const row = byEmail(db, email)
  const now = Date.now()
  const ok = await verifyPassword(password, row?.password_hash ?? DUMMY_HASH)
  if (!row || !row.password_hash || !row.active || (row.locked_until && row.locked_until > now)) return null
  if (!ok) {
    const failures = row.failed_logins + 1
    const lock = failures >= MAX_FAILURES ? now + LOCK_MS : null
    db.prepare('UPDATE customers SET failed_logins = ?, locked_until = ? WHERE id = ?').run(lock ? 0 : failures, lock, row.id)
    if (lock) securityLog('customer_locked', { customer: row.id })
    return null
  }
  db.prepare('UPDATE customers SET failed_logins = 0, locked_until = NULL, last_login_at = ? WHERE id = ?').run(now, row.id)
  return publicCustomer(row)
}

/** Finds or creates the account for a verified Google identity. Links by email when the address already has an account. */
export function customerFromGoogle(db: DatabaseSync, g: { sub: string; email: string; name: string }): Customer | null {
  const now = Date.now()
  let row = db.prepare('SELECT * FROM customers WHERE google_sub = ?').get(g.sub) as CustomerRow | undefined
  if (!row) {
    const existing = byEmail(db, g.email)
    if (existing) {
      // Google has verified this address, so whoever holds the Google account holds the email. If nobody
      // had confirmed it before, the password may be a stranger's who signed up with this address first:
      // drop it, their sessions, their emailed links and the phone number they typed.
      if (existing.email_verified_at === null) {
        db.prepare('UPDATE customers SET google_sub = ?, password_hash = NULL, name = ?, phone = NULL WHERE id = ?').run(g.sub, g.name, existing.id)
        db.prepare('DELETE FROM customer_sessions WHERE customer_id = ?').run(existing.id)
        db.prepare('DELETE FROM customer_tokens WHERE customer_id = ?').run(existing.id)
      }
      db.prepare('UPDATE customers SET google_sub = ?, email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?').run(g.sub, now, existing.id)
    } else {
      db.prepare('INSERT INTO customers (email, name, google_sub, email_verified_at, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?)').run(normaliseEmail(g.email), g.name, g.sub, now, now, now)
    }
    row = db.prepare('SELECT * FROM customers WHERE google_sub = ?').get(g.sub) as CustomerRow
  }
  if (!row.active) return null
  db.prepare('UPDATE customers SET last_login_at = ? WHERE id = ?').run(now, row.id)
  return publicCustomer(row)
}

export function startCustomerSession(db: DatabaseSync, event: H3Event, customer: Customer) {
  const id = randomToken(32)
  const csrf = randomToken(24)
  const now = Date.now()
  db.prepare('DELETE FROM customer_sessions WHERE expires_at < ?').run(now)
  db.prepare('INSERT INTO customer_sessions (id_hash, customer_id, csrf_token, created_at, last_seen_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)').run(sha256(id), customer.id, csrf, now, now, now + SESSION_MS)
  setCookie(event, CUSTOMER_COOKIE, id, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: SESSION_MS / 1000 })
  return csrf
}

export function endCustomerSession(db: DatabaseSync, event: H3Event) {
  const id = getCookie(event, CUSTOMER_COOKIE)
  if (id) db.prepare('DELETE FROM customer_sessions WHERE id_hash = ?').run(sha256(id))
  deleteCookie(event, CUSTOMER_COOKIE, { path: '/' })
}

/** The signed-in customer, or null. */
export function currentCustomer(db: DatabaseSync, event: H3Event): (Customer & { csrf: string }) | null {
  const id = getCookie(event, CUSTOMER_COOKIE)
  if (!id || id.length > 100) return null
  const now = Date.now()
  const row = db
    .prepare('SELECT c.*, x.csrf_token, x.expires_at FROM customer_sessions x JOIN customers c ON c.id = x.customer_id WHERE x.id_hash = ? AND c.active = 1')
    .get(sha256(id)) as (CustomerRow & { csrf_token: string; expires_at: number }) | undefined
  if (!row || row.expires_at < now) return null
  return { ...publicCustomer(row), csrf: row.csrf_token }
}

/** Account endpoints that change something call this first: no session is 401, a missing or wrong CSRF token 403. */
export function requireCustomer(db: DatabaseSync, event: H3Event): Customer {
  const customer = currentCustomer(db, event)
  if (!customer) throw createError({ statusCode: 401, statusMessage: 'Sign in required', data: { message: 'Please sign in to continue.' } })
  if (event.method !== 'GET' && event.method !== 'HEAD') {
    const sent = Buffer.from(String(getHeader(event, 'x-csrf-token') ?? ''))
    const want = Buffer.from(customer.csrf)
    if (sent.length !== want.length || !timingSafeEqual(sent, want)) {
      securityLog('csrf_failed', { customer: customer.id, path: event.path.split('?')[0], ip: clientIp(event) })
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }
  }
  const { csrf: _csrf, ...rest } = customer
  return rest
}

// ---------- one-time email links ---------------------------------------------------------------

/** Makes a link token. Older unused tokens of the same kind for this customer stop working. */
export function createEmailToken(db: DatabaseSync, customerId: number, purpose: 'verify' | 'reset') {
  const token = randomToken(32)
  const now = Date.now()
  db.prepare('DELETE FROM customer_tokens WHERE customer_id = ? AND purpose = ?').run(customerId, purpose)
  db.prepare('DELETE FROM customer_tokens WHERE expires_at < ?').run(now)
  db.prepare('INSERT INTO customer_tokens (token_hash, customer_id, purpose, expires_at) VALUES (?, ?, ?, ?)').run(sha256(token), customerId, purpose, now + (purpose === 'verify' ? VERIFY_MS : RESET_MS))
  return token
}

/** Uses a token once. Returns the customer id, or null when it is unknown, used or expired. */
export function consumeEmailToken(db: DatabaseSync, token: string, purpose: 'verify' | 'reset'): number | null {
  const row = db.prepare('SELECT customer_id, expires_at, used_at FROM customer_tokens WHERE token_hash = ? AND purpose = ?').get(sha256(token), purpose) as { customer_id: number; expires_at: number; used_at: number | null } | undefined
  if (!row || row.used_at !== null || row.expires_at < Date.now()) return null
  db.prepare('UPDATE customer_tokens SET used_at = ? WHERE token_hash = ?').run(Date.now(), sha256(token))
  return row.customer_id
}

export const markVerified = (db: DatabaseSync, customerId: number) =>
  db.prepare('UPDATE customers SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?').run(Date.now(), customerId)

/** Sets a new password, signs the customer out everywhere and clears any lock. */
export async function setCustomerPassword(db: DatabaseSync, customerId: number, password: string) {
  const hash = await hashPassword(password, CUSTOMER_MIN_PASSWORD)
  db.prepare('UPDATE customers SET password_hash = ?, failed_logins = 0, locked_until = NULL WHERE id = ?').run(hash, customerId)
  db.prepare('DELETE FROM customer_sessions WHERE customer_id = ?').run(customerId)
}

export const customerByEmail = (db: DatabaseSync, email: string) => {
  const r = byEmail(db, email)
  return r && r.active ? publicCustomer(r) : null
}

export function updateCustomerProfile(db: DatabaseSync, customerId: number, name: string, phone: string | null) {
  db.prepare('UPDATE customers SET name = ?, phone = ? WHERE id = ?').run(name, phone, customerId)
}

/** Links a new booking, repair or order to the customer's account. */
export function attachToCustomer(db: DatabaseSync, table: 'bookings' | 'repairs' | 'orders', id: number, customerId: number) {
  db.prepare(`UPDATE ${table} SET customer_id = ? WHERE id = ?`).run(customerId, id)
}
