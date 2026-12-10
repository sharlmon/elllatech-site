// Sign in with Google: checks the ID token the browser gets from Google, on our server, with Node's
// own crypto (no extra packages). We check the signature against Google's published keys, the issuer,
// that the token was made for our client id, that it has not expired and that Google verified the email.
import { createPublicKey, createVerify } from 'node:crypto'

interface Jwk { kid: string; kty: string; n: string; e: string; alg?: string }
export type KeyFetcher = () => Promise<Jwk[]>

let cache: { keys: Jwk[]; until: number } | null = null

const fetchGoogleKeys: KeyFetcher = async () => {
  const res = await fetch('https://www.googleapis.com/oauth2/v3/certs', { signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error('Could not read Google keys')
  return ((await res.json()) as { keys: Jwk[] }).keys
}

const decode = (part: string) => JSON.parse(Buffer.from(part, 'base64url').toString('utf8')) as Record<string, unknown>

export interface GoogleIdentity { sub: string; email: string; name: string }

/** Returns the identity, or null for anything that does not check out. Never throws on bad input. */
export async function verifyGoogleIdToken(credential: string, clientId: string, keys: KeyFetcher = fetchGoogleKeys, now = Date.now()): Promise<GoogleIdentity | null> {
  try {
    if (!clientId || credential.length > 4096) return null
    const parts = credential.split('.')
    if (parts.length !== 3) return null
    const header = decode(parts[0]!)
    const claims = decode(parts[1]!)
    if (header.alg !== 'RS256' || typeof header.kid !== 'string') return null
    if (!cache || cache.until < now) cache = { keys: await keys(), until: now + 3600_000 }
    const jwk = cache.keys.find(k => k.kid === header.kid)
    if (!jwk) return null
    const ok = createVerify('RSA-SHA256').update(`${parts[0]}.${parts[1]}`).verify(createPublicKey({ key: { kty: 'RSA', n: jwk.n, e: jwk.e }, format: 'jwk' }), Buffer.from(parts[2]!, 'base64url'))
    if (!ok) return null
    if (claims.iss !== 'https://accounts.google.com' && claims.iss !== 'accounts.google.com') return null
    if (claims.aud !== clientId) return null
    if (typeof claims.exp !== 'number' || claims.exp * 1000 < now) return null
    if (claims.email_verified !== true || typeof claims.email !== 'string' || typeof claims.sub !== 'string') return null
    const name = typeof claims.name === 'string' && claims.name.trim() ? claims.name.trim().slice(0, 80) : claims.email.split('@')[0]!
    return { sub: claims.sub, email: claims.email, name }
  } catch {
    return null
  }
}

export function resetGoogleKeyCache() {
  cache = null
}
