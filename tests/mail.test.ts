import { afterEach, expect, it, vi } from 'vitest'
import { mailConfigured, sendMail, setTransport } from '../server/utils/mailer'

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
