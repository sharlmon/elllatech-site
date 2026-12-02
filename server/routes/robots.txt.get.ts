// Until the real domain is set (NUXT_PUBLIC_SITE_URL), ask crawlers to stay out. Crawlers only read
// this file at the top of a domain, so it matters once the site has its own address.
export default defineEventHandler(event => {
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  const site = String(useRuntimeConfig(event).public.siteUrl || '').replace(/\/$/, '')
  if (!site) return 'User-agent: *\nDisallow: /\n'
  return `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`
})
