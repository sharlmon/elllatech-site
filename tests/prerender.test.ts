import { afterEach, describe, expect, it, vi } from 'vitest'

// Pages built ahead of time are built with nobody signed in. On the booking server that sent signed-in
// customers back to the sign-in page, so these guard what is built ahead and what stays hidden.
async function config(env: Record<string, string>) {
  vi.resetModules()
  vi.stubGlobal('defineNuxtConfig', (c: unknown) => c)
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value)
  return (await import('../nuxt.config')).default as unknown as {
    nitro: { prerender: { crawlLinks: boolean; routes: string[] } }
    runtimeConfig: { public: { indexable: boolean } }
  }
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('pages built ahead of time', () => {
  it('builds none on the booking server, where a page depends on who is signed in', async () => {
    const { nitro } = await config({ NUXT_PUBLIC_BOOKING_API: '1' })
    expect(nitro.prerender).toMatchObject({ crawlLinks: false, routes: [] })
  })

  it('still builds the whole site for the static host', async () => {
    const { nitro } = await config({ NUXT_PUBLIC_BOOKING_API: '' })
    expect(nitro.prerender.crawlLinks).toBe(true)
    expect(nitro.prerender.routes).toContain('/book/carpet')
  })
})

describe('search engines', () => {
  it('stay out of a build made without the site address, even if the server is given one later', async () => {
    expect((await config({ NUXT_PUBLIC_SITE_URL: '' })).runtimeConfig.public.indexable).toBe(false)
    expect((await config({ NUXT_PUBLIC_SITE_URL: 'https://example.test' })).runtimeConfig.public.indexable).toBe(true)
  })
})
