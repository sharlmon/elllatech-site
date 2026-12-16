import { generateKeyPairSync, createSign } from 'node:crypto'
import { beforeEach, describe, expect, it } from 'vitest'
import { openDb } from '../server/utils/db'
import {
  checkCustomerCredentials, consumeEmailToken, createEmailToken, customerByEmail, customerFromGoogle, markVerified, registerCustomer, setCustomerPassword
} from '../server/utils/customers'
import { resetGoogleKeyCache, verifyGoogleIdToken } from '../server/utils/google'
import { buildMessage } from '../server/utils/mailer'

const PASS = 'a long test passphrase'
const input = { name: 'Wanjiru', email: 'Wanjiru@Example.com', password: PASS, phone: '+254712345678' }

describe('customer accounts', () => {
  it('registers once per email, whatever the capitalisation', async () => {
    const db = openDb(':memory:')
    const first = await registerCustomer(db, input)
    expect(first).toMatchObject({ email: 'wanjiru@example.com', verified: false, hasPassword: true, google: false })
    expect(await registerCustomer(db, { ...input, email: 'WANJIRU@example.com' })).toBeNull()
  })

  it('refuses short passwords', async () => {
    await expect(registerCustomer(openDb(':memory:'), { ...input, password: 'short' })).rejects.toThrow()
  })

  it('signs in with the right password and gives one answer for every kind of failure', async () => {
    const db = openDb(':memory:')
    await registerCustomer(db, input)
    expect(await checkCustomerCredentials(db, 'wanjiru@example.com', PASS)).toMatchObject({ name: 'Wanjiru' })
    expect(await checkCustomerCredentials(db, 'wanjiru@example.com', 'wrong')).toBeNull()
    expect(await checkCustomerCredentials(db, 'nobody@example.com', 'wrong')).toBeNull()
  })

  it('locks after repeated failures, even against the right password', async () => {
    const db = openDb(':memory:')
    await registerCustomer(db, input)
    for (let i = 0; i < 8; i++) await checkCustomerCredentials(db, input.email, 'wrong')
    expect(await checkCustomerCredentials(db, input.email, PASS)).toBeNull()
    db.exec('UPDATE customers SET locked_until = 1')
    expect(await checkCustomerCredentials(db, input.email, PASS)).not.toBeNull()
  })

  it('stores only a hash of the password and of email tokens', async () => {
    const db = openDb(':memory:')
    const c = (await registerCustomer(db, input))!
    const token = createEmailToken(db, c.id, 'verify')
    const row = db.prepare('SELECT password_hash FROM customers').get() as { password_hash: string }
    expect(row.password_hash.startsWith('scrypt$')).toBe(true)
    expect(JSON.stringify(db.prepare('SELECT * FROM customer_tokens').all())).not.toContain(token)
  })

  it('uses an email link once, only for its own purpose, and not after it expires', async () => {
    const db = openDb(':memory:')
    const c = (await registerCustomer(db, input))!
    const verify = createEmailToken(db, c.id, 'verify')
    expect(consumeEmailToken(db, verify, 'reset')).toBeNull()
    expect(consumeEmailToken(db, verify, 'verify')).toBe(c.id)
    expect(consumeEmailToken(db, verify, 'verify')).toBeNull()
    const reset = createEmailToken(db, c.id, 'reset')
    db.exec('UPDATE customer_tokens SET expires_at = 1')
    expect(consumeEmailToken(db, reset, 'reset')).toBeNull()
  })

  it('a newer link replaces the older one', async () => {
    const db = openDb(':memory:')
    const c = (await registerCustomer(db, input))!
    const a = createEmailToken(db, c.id, 'reset')
    const b = createEmailToken(db, c.id, 'reset')
    expect(consumeEmailToken(db, a, 'reset')).toBeNull()
    expect(consumeEmailToken(db, b, 'reset')).toBe(c.id)
  })

  it('a reset sets the new password and signs the customer out everywhere', async () => {
    const db = openDb(':memory:')
    const c = (await registerCustomer(db, input))!
    db.prepare("INSERT INTO customer_sessions (id_hash, customer_id, csrf_token, created_at, last_seen_at, expires_at) VALUES ('x', ?, 'c', 0, 0, 9e15)").run(c.id)
    await setCustomerPassword(db, c.id, 'another long passphrase')
    expect(await checkCustomerCredentials(db, input.email, PASS)).toBeNull()
    expect(await checkCustomerCredentials(db, input.email, 'another long passphrase')).not.toBeNull()
    expect(db.prepare('SELECT COUNT(*) AS n FROM customer_sessions').get()).toEqual({ n: 0 })
    markVerified(db, c.id)
    expect(customerByEmail(db, input.email)?.verified).toBe(true)
  })

  it('does not let a disabled account in', async () => {
    const db = openDb(':memory:')
    await registerCustomer(db, input)
    db.exec('UPDATE customers SET active = 0')
    expect(await checkCustomerCredentials(db, input.email, PASS)).toBeNull()
    expect(customerByEmail(db, input.email)).toBeNull()
  })

  it('creates an account from Google, and links Google to an existing email', async () => {
    const db = openDb(':memory:')
    const fresh = customerFromGoogle(db, { sub: 'g1', email: 'amina@example.com', name: 'Amina' })
    expect(fresh).toMatchObject({ verified: true, google: true, hasPassword: false })
    expect(customerFromGoogle(db, { sub: 'g1', email: 'amina@example.com', name: 'Amina' })?.id).toBe(fresh!.id)
    await registerCustomer(db, input)
    const linked = customerFromGoogle(db, { sub: 'g2', email: 'WANJIRU@example.com', name: 'Wanjiru' })
    expect(linked).toMatchObject({ google: true, hasPassword: false, verified: true })
    expect(db.prepare('SELECT COUNT(*) AS n FROM customers').get()).toEqual({ n: 2 })
  })

  it('keeps the password of a confirmed account when Google is linked', async () => {
    const db = openDb(':memory:')
    const made = await registerCustomer(db, input)
    markVerified(db, made!.id)
    expect(customerFromGoogle(db, { sub: 'g3', email: input.email, name: 'W' })).toMatchObject({ hasPassword: true, google: true })
    expect(await checkCustomerCredentials(db, input.email, PASS)).not.toBeNull()
  })

  it('shuts out whoever signed up first with an address they never confirmed', async () => {
    const db = openDb(':memory:')
    const squatter = await registerCustomer(db, { ...input, phone: '0700000000' })
    createEmailToken(db, squatter!.id, 'verify')
    db.prepare("INSERT INTO customer_sessions (id_hash, customer_id, csrf_token, created_at, last_seen_at, expires_at) VALUES ('h', ?, 'c', 0, 0, 9e15)").run(squatter!.id)
    const owner = customerFromGoogle(db, { sub: 'g4', email: input.email, name: 'Owner' })
    expect(owner).toMatchObject({ id: squatter!.id, name: 'Owner', phone: null, hasPassword: false })
    expect(await checkCustomerCredentials(db, input.email, PASS)).toBeNull()
    for (const table of ['customer_sessions', 'customer_tokens']) expect(db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get()).toEqual({ n: 0 })
  })
})

describe('Google ID tokens', () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const jwk = { ...(publicKey.export({ format: 'jwk' }) as { n: string; e: string; kty: string }), kid: 'k1' }
  const CLIENT = 'client-123.apps.googleusercontent.com'
  const NOW = 1_800_000_000_000
  const keys = async () => [jwk]
  const sign = (claims: Record<string, unknown>, header: Record<string, unknown> = { alg: 'RS256', kid: 'k1' }, key = privateKey) => {
    const part = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url')
    const body = `${part(header)}.${part(claims)}`
    return `${body}.${createSign('RSA-SHA256').update(body).sign(key).toString('base64url')}`
  }
  const good = { iss: 'https://accounts.google.com', aud: CLIENT, exp: NOW / 1000 + 600, sub: '1234', email: 'amina@example.com', email_verified: true, name: 'Amina' }
  beforeEach(() => resetGoogleKeyCache())

  it('accepts a good token', async () => {
    expect(await verifyGoogleIdToken(sign(good), CLIENT, keys, NOW)).toEqual({ sub: '1234', email: 'amina@example.com', name: 'Amina' })
  })
  it('refuses a token for another client, an unverified email, an expired token and a wrong issuer', async () => {
    expect(await verifyGoogleIdToken(sign({ ...good, aud: 'other' }), CLIENT, keys, NOW)).toBeNull()
    expect(await verifyGoogleIdToken(sign({ ...good, email_verified: false }), CLIENT, keys, NOW)).toBeNull()
    expect(await verifyGoogleIdToken(sign({ ...good, exp: NOW / 1000 - 1 }), CLIENT, keys, NOW)).toBeNull()
    expect(await verifyGoogleIdToken(sign({ ...good, iss: 'https://evil.example' }), CLIENT, keys, NOW)).toBeNull()
  })
  it('refuses a token signed with another key, an unknown key id, another algorithm and rubbish', async () => {
    const other = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey
    expect(await verifyGoogleIdToken(sign(good, undefined, other), CLIENT, keys, NOW)).toBeNull()
    expect(await verifyGoogleIdToken(sign(good, { alg: 'RS256', kid: 'zzz' }), CLIENT, keys, NOW)).toBeNull()
    expect(await verifyGoogleIdToken(sign(good, { alg: 'none', kid: 'k1' }), CLIENT, keys, NOW)).toBeNull()
    expect(await verifyGoogleIdToken('not.a.token', CLIENT, keys, NOW)).toBeNull()
    expect(await verifyGoogleIdToken(sign(good), '', keys, NOW)).toBeNull()
  })
})

describe('mail messages', () => {
  it('cannot be given extra headers through the address or subject', () => {
    const m = buildMessage('ELLLATECH <no-reply@example.com>', { to: 'a@example.com\r\nBcc: spy@example.com', subject: 'Hi\r\nBcc: spy@example.com', text: 'x' }, 'example.com')
    expect(m.split('\r\n').some(line => line.startsWith('Bcc:'))).toBe(false)
  })
})
