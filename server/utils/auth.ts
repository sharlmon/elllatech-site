// Staff sign-in. Server-side sessions: the cookie holds a random id, the database holds only its hash.
// Cookies are HttpOnly, SameSite=Strict and Secure in production; every change also needs the
// session's CSRF token in the X-CSRF-Token header. Idle timeout 2 hours, absolute limit 12 hours.
import type { DatabaseSync } from 'node:sqlite'
import type { H3Event } from 'h3'
import { createError, deleteCookie, getCookie, getHeader, setCookie } from 'h3'
import { timingSafeEqual } from 'node:crypto'
import { DUMMY_HASH, verifyPassword } from './password'
import { randomToken, sha256 } from './tokens'
import { securityLog, clientIp } from './http'

export const COOKIE = process.env.NODE_ENV === 'production' ? '__Host-elt_staff' : 'elt_staff'
const IDLE_MS = 2 * 3600_000
const ABSOLUTE_MS = 12 * 3600_000
const MAX_FAILURES = 8
const LOCK_MS = 15 * 60_000

export type Role = 'admin' | 'staff'
export interface Staff { id: number; username: string; role: Role }

interface StaffRow { id: number; username: string; password_hash: string; role: Role; active: number; failed_logins: number; locked_until: number | null }

/** Checks a username and password. Same answer, and about the same time, for every kind of failure. */
export async function checkCredentials(db: DatabaseSync, username: string, password: string): Promise<Staff | null> {
  const row = db.prepare('SELECT id, username, password_hash, role, active, failed_logins, locked_until FROM staff WHERE username = ?').get(username) as StaffRow | undefined
  const now = Date.now()
  const ok = await verifyPassword(password, row?.password_hash ?? DUMMY_HASH)
  if (!row || !row.active || (row.locked_until && row.locked_until > now)) return null
  if (!ok) {
    const failures = row.failed_logins + 1
    const lock = failures >= MAX_FAILURES ? now + LOCK_MS : null
    db.prepare('UPDATE staff SET failed_logins = ?, locked_until = ? WHERE id = ?').run(lock ? 0 : failures, lock, row.id)
    if (lock) securityLog('staff_locked', { staff: row.id })
    return null
  }
  db.prepare('UPDATE staff SET failed_logins = 0, locked_until = NULL, last_login_at = ? WHERE id = ?').run(now, row.id)
  return { id: row.id, username: row.username, role: row.role }
}

export function startSession(db: DatabaseSync, event: H3Event, staff: Staff) {
  const id = randomToken(32)
  const csrf = randomToken(24)
  const now = Date.now()
  db.prepare('DELETE FROM sessions WHERE expires_at < ? OR last_seen_at < ?').run(now, now - IDLE_MS)
  db.prepare('INSERT INTO sessions (id_hash, staff_id, csrf_token, created_at, last_seen_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)').run(sha256(id), staff.id, csrf, now, now, now + ABSOLUTE_MS)
  setCookie(event, COOKIE, id, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: ABSOLUTE_MS / 1000 })
  return csrf
}

export function endSession(db: DatabaseSync, event: H3Event) {
  const id = getCookie(event, COOKIE)
  if (id) db.prepare('DELETE FROM sessions WHERE id_hash = ?').run(sha256(id))
  deleteCookie(event, COOKIE, { path: '/' })
}

/** The signed-in staff member, or null. Refreshes the idle timer. */
export function currentStaff(db: DatabaseSync, event: H3Event): (Staff & { csrf: string }) | null {
  const id = getCookie(event, COOKIE)
  if (!id || id.length > 100) return null
  const now = Date.now()
  const row = db
    .prepare('SELECT s.id, s.username, s.role, x.csrf_token, x.last_seen_at, x.expires_at FROM sessions x JOIN staff s ON s.id = x.staff_id WHERE x.id_hash = ? AND s.active = 1')
    .get(sha256(id)) as { id: number; username: string; role: Role; csrf_token: string; last_seen_at: number; expires_at: number } | undefined
  if (!row || row.expires_at < now || row.last_seen_at < now - IDLE_MS) return null
  if (now - row.last_seen_at > 60_000) db.prepare('UPDATE sessions SET last_seen_at = ? WHERE id_hash = ?').run(now, sha256(id))
  return { id: row.id, username: row.username, role: row.role, csrf: row.csrf_token }
}

/**
 * Every staff endpoint calls this first. Deny by default: no session means 401, the wrong role 403,
 * and any change (not GET) without the matching CSRF token 403.
 */
export function requireStaff(db: DatabaseSync, event: H3Event, role?: Role): Staff {
  const staff = currentStaff(db, event)
  if (!staff) throw createError({ statusCode: 401, statusMessage: 'Sign in required' })
  if (event.method !== 'GET' && event.method !== 'HEAD') {
    const sent = String(getHeader(event, 'x-csrf-token') ?? '')
    const a = Buffer.from(sent)
    const b = Buffer.from(staff.csrf)
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      securityLog('csrf_failed', { staff: staff.id, path: event.path.split('?')[0] })
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }
  }
  if (role === 'admin' && staff.role !== 'admin') {
    securityLog('access_denied', { staff: staff.id, path: event.path.split('?')[0], ip: clientIp(event) })
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
  return { id: staff.id, username: staff.username, role: staff.role }
}
