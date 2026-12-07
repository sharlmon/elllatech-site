// Shared request helpers: client address, rate limits, validated JSON bodies, security log lines.
import type { H3Event } from 'h3'
import { createError, getHeader, getRequestIP, readBody } from 'h3'
import type { ZodType } from 'zod'

/** Behind a reverse proxy (TRUST_PROXY=1) the client address comes from X-Forwarded-For. */
export const clientIp = (event: H3Event) => getRequestIP(event, { xForwardedFor: process.env.TRUST_PROXY === '1' }) ?? 'unknown'

// In-memory sliding windows. Enough for one server process; resets when it restarts.
const hits = new Map<string, number[]>()

export function rateLimit(event: H3Event, name: string, limit: number, windowMs: number, extraKey = '') {
  const key = `${name}:${clientIp(event)}:${extraKey}`
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter(t => now - t < windowMs)
  if (recent.length >= limit) {
    securityLog('rate_limited', { name, ip: clientIp(event) })
    throw createError({ statusCode: 429, statusMessage: 'Too many requests', data: { message: 'Too many tries. Please wait a few minutes and try again.' } })
  }
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 50_000) hits.clear()
}

export function resetRateLimits() {
  hits.clear()
}

/** Reads a JSON body and validates it. Field messages are ours (never raw input), safe to show. */
export async function readValid<T>(event: H3Event, schema: ZodType<T>): Promise<T> {
  if (!String(getHeader(event, 'content-type') ?? '').startsWith('application/json')) {
    throw createError({ statusCode: 415, statusMessage: 'Unsupported media type' })
  }
  const body = await readBody(event).catch(() => undefined)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    const fields: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const path = issue.path.join('.') || 'form'
      fields[path] ??= issue.code === 'custom' ? issue.message : 'Please check this.'
    }
    securityLog('validation_failed', { path: event.path.split('?')[0], fields: Object.keys(fields).join(',') })
    throw createError({ statusCode: 400, statusMessage: 'Invalid request', data: { message: 'Please check the highlighted fields.', fields } })
  }
  return parsed.data
}

export const notFound = () => createError({ statusCode: 404, statusMessage: 'Not found' })

/** One JSON line per security event, on stdout. Never pass passwords, tokens or personal details. */
export function securityLog(event: string, fields: Record<string, string | number | boolean | null | undefined> = {}) {
  const clean = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, typeof v === 'string' ? v.replace(/[\r\n]/g, ' ').slice(0, 200) : v]))
  console.log(JSON.stringify({ at: new Date().toISOString(), event, ...clean }))
}
