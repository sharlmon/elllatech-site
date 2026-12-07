// Security headers on every response from the Node server. (GitHub Pages cannot set headers; the
// reverse proxy adds Strict-Transport-Security once the domain has HTTPS.)
// The content security policy blocks framing, plugins and form posts elsewhere. Script sources are
// not locked down yet because Nuxt adds inline scripts; that is an open item in docs/SECURITY.md.
import { defineEventHandler, setHeaders } from 'h3'

export default defineEventHandler(event => {
  setHeaders(event, {
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'x-frame-options': 'DENY',
    'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
    'content-security-policy': "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'"
  })
  if (event.path.startsWith('/api/')) setHeaders(event, { 'cache-control': 'no-store' })
})
