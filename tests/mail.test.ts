import { afterEach, expect, it, vi } from 'vitest'
import { buildMessage, mailConfigured, sendMail, setTransport } from '../server/utils/mailer'
import { renderLetter } from '../server/utils/mailTemplate'

afterEach(() => {
  setTransport(null)
  vi.unstubAllEnvs()
})

it('requires a working configuration for public recovery links', () => {
  vi.stubEnv('MAIL_HOST', '')
  expect(mailConfigured()).toBe(false)
  vi.stubEnv('MAIL_HOST', 'smtp.example.invalid')
  vi.stubEnv('MAIL_USER', 'test@example.invalid')
  vi.stubEnv('MAIL_PASS', 'dummy')
  vi.stubEnv('MAIL_PORT', '465')
  vi.stubEnv('NUXT_PUBLIC_SITE_URL', '')
  expect(mailConfigured()).toBe(false)
  vi.stubEnv('NUXT_PUBLIC_SITE_URL', 'https://example.invalid')
  expect(mailConfigured()).toBe(true)
  vi.stubEnv('MAIL_PASS', '')
  expect(mailConfigured()).toBe(false)
})

it('distinguishes SMTP acceptance from a transport failure', async () => {
  const mail = { to: 'test@example.invalid', subject: 'Test', text: 'Sample' }
  setTransport(async () => { throw new Error('offline') })
  expect(await sendMail(mail)).toBe(false)
  setTransport(async () => {})
  expect(await sendMail(mail)).toBe(true)
})

it('sends a styled version beside the plain text, with every value escaped', () => {
  const { text, html } = renderLetter({
    heading: 'A <b>heading</b>', lines: ['Fish & "chips"'], reference: 'ELL-1',
    action: { label: 'Open', url: 'https://example.invalid/a?b=1&c=2' }
  }, 'https://example.invalid')
  expect(html).not.toContain('<b>heading')
  expect(html).toContain('Fish &#38; &#34;chips&#34;')
  expect(text).toContain('https://example.invalid/a?b=1&c=2')
  expect(text).toContain('Reference: ELL-1')

  const message = buildMessage('A <a@example.invalid>', { to: 'b@example.invalid', subject: 'Hi', text, html }, 'mail.example.invalid')
  const boundary = /boundary="([^"]+)"/.exec(message)![1]!
  expect(message.split(`--${boundary}`)).toHaveLength(4)
  expect(message.indexOf('text/plain')).toBeLessThan(message.indexOf('text/html'))
  expect(message.split('\r\n').every(line => line.length <= 200)).toBe(true)
})
