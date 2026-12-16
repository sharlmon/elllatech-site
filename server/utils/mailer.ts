// Sends email through our own mail server (Mailcow) over SMTP with TLS (port 465), using only Node's
// built-in tls module. Settings come from the environment: MAIL_HOST, MAIL_PORT (465), MAIL_USER,
// MAIL_PASS, MAIL_FROM. With no MAIL_HOST nothing is sent. Message bodies are never logged.
import { connect } from 'node:tls'
import { randomUUID } from 'node:crypto'
import { securityLog } from './http'
import { renderLetter, type Letter } from './mailTemplate'

export interface Mail { to: string; subject: string; text: string; html?: string }
export type Transport = (mail: Mail) => Promise<void>

let override: Transport | null = null
/** For tests: capture mail instead of sending it. */
export const setTransport = (t: Transport | null) => { override = t }

const clean = (v: string) => v.replace(/[\r\n]+/g, ' ').trim()
const encodedWord = (v: string) => (/^[\x20-\x7e]*$/.test(v) ? clean(v) : `=?UTF-8?B?${Buffer.from(clean(v)).toString('base64')}?=`)

const base64 = (v: string) => Buffer.from(v.replace(/\r?\n/g, '\r\n'), 'utf8').toString('base64').replace(/(.{76})/g, '$1\r\n')
const part = (type: string, content: string) => [`Content-Type: ${type}; charset=utf-8`, 'Content-Transfer-Encoding: base64', '', base64(content)]

export function buildMessage(from: string, mail: Mail, host: string) {
  const headers = [
    `From: ${clean(from)}`,
    `To: ${clean(mail.to)}`,
    `Subject: ${encodedWord(mail.subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${randomUUID()}@${host}>`,
    'MIME-Version: 1.0'
  ]
  if (!mail.html) return [...headers, ...part('text/plain', mail.text)].join('\r\n')
  // Both versions: mail apps show the last one they can, so the HTML goes after the plain text.
  const boundary = `elllatech-${randomUUID()}`
  return [
    ...headers,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    ...part('text/plain', mail.text),
    `--${boundary}`,
    ...part('text/html', mail.html),
    `--${boundary}--`
  ].join('\r\n')
}

function smtpSend(mail: Mail) {
  const host = process.env.MAIL_HOST!
  const port = Number(process.env.MAIL_PORT || 465)
  const user = process.env.MAIL_USER ?? ''
  const pass = process.env.MAIL_PASS ?? ''
  const from = process.env.MAIL_FROM || user
  return new Promise<void>((resolve, reject) => {
    const socket = connect({ host, port, servername: host, minVersion: 'TLSv1.2' })
    socket.setTimeout(20_000, () => { socket.destroy(); reject(new Error('mail timeout')) })
    let buffer = ''
    let waiting: ((code: number, text: string) => void) | null = null
    socket.setEncoding('utf8')
    socket.on('data', chunk => {
      buffer += chunk
      for (;;) {
        const end = buffer.search(/^\d{3} .*\r?\n/m)
        if (end === -1) return
        const lineEnd = buffer.indexOf('\n', end)
        const block = buffer.slice(0, lineEnd + 1)
        buffer = buffer.slice(lineEnd + 1)
        const code = Number(block.slice(end, end + 3))
        const cb = waiting
        waiting = null
        cb?.(code, block)
      }
    })
    socket.on('error', reject)
    const expect = (ok: number[]) => new Promise<void>((res, rej) => { waiting = (code) => (ok.includes(code) ? res() : rej(new Error(`mail server answered ${code}`))) })
    const say = async (line: string, ok: number[]) => { const p = expect(ok); socket.write(`${line}\r\n`); await p }
    ;(async () => {
      await expect([220])
      await say(`EHLO ${host}`, [250])
      if (user) {
        await say('AUTH LOGIN', [334])
        await say(Buffer.from(user).toString('base64'), [334])
        await say(Buffer.from(pass).toString('base64'), [235])
      }
      await say(`MAIL FROM:<${clean(from).replace(/^.*<|>.*$/g, '')}>`, [250])
      await say(`RCPT TO:<${clean(mail.to)}>`, [250, 251])
      await say('DATA', [354])
      const message = buildMessage(from, mail, host).replace(/^\./gm, '..')
      await say(`${message}\r\n.`, [250])
      socket.write('QUIT\r\n')
      socket.end()
      resolve()
    })().catch(error => { socket.destroy(); reject(error) })
  })
}

export function mailConfigured() {
  if (override) return true
  const { MAIL_HOST, MAIL_USER, MAIL_PASS, MAIL_FROM, MAIL_PORT, NUXT_PUBLIC_SITE_URL } = process.env
  const port = Number(MAIL_PORT || 465)
  if (!MAIL_HOST || !(MAIL_FROM || MAIL_USER) || (MAIL_USER && !MAIL_PASS)) return false
  if (!Number.isInteger(port) || port < 1 || port > 65535) return false
  try {
    const url = new URL(NUXT_PUBLIC_SITE_URL || '')
    return url.protocol === 'https:' && !url.search && !url.hash && !url.username && !url.password
  } catch { return false }
}

/** Sends one email. Never throws: a mail problem must not break sign-up. Returns whether it was handed to the mail server. */
export async function sendMail(mail: Mail): Promise<boolean> {
  try {
    if (override) { await override(mail); return true }
    if (!mailConfigured()) {
      securityLog('mail_not_configured', { subject: mail.subject })
      return false
    }
    await smtpSend(mail)
    return true
  } catch {
    securityLog('mail_failed', { subject: mail.subject })
    return false
  }
}

/** A first name safe to print: letters only, so a name can never carry a link or a sales pitch. */
export const plainFirstName = (name: string) => (name.trim().split(/\s+/)[0] ?? '').replace(/[^\p{L}\p{M}'-]/gu, '').slice(0, 30) || 'there'

const base = () => (process.env.NUXT_PUBLIC_SITE_URL ?? '').replace(/\/$/, '')
const appBase = () => base() || `http://localhost:3400${(process.env.NUXT_APP_BASE_URL ?? '/').replace(/\/$/, '')}`

/** A styled message and its plain-text twin, for one subject line. */
export const letterMail = (subject: string, letter: Letter): Omit<Mail, 'to'> => ({ subject, ...renderLetter(letter, base()) })

export const verifyMail = (name: string, token: string) => letterMail('Confirm your ELLLATECH email', {
  heading: 'Confirm your email',
  greeting: `Hello ${plainFirstName(name)},`,
  lines: ['Welcome to ELLLATECH. Please confirm your email address.'],
  action: { label: 'Confirm my email', url: `${appBase()}/account/verify/?token=${token}` },
  note: 'The link works for 3 days. If you did not make an account, you can ignore this message.'
})

export const resetMail = (name: string, token: string) => letterMail('Reset your ELLLATECH password', {
  heading: 'Reset your password',
  greeting: `Hello ${plainFirstName(name)},`,
  lines: ['We got a request to reset your password.'],
  action: { label: 'Choose a new password', url: `${appBase()}/account/reset/?token=${token}` },
  note: 'The link works for 1 hour and only once. If you did not ask for this, ignore this message and your password stays as it is.'
})
