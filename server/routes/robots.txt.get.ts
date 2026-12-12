// Until the real domain is set (NUXT_PUBLIC_SITE_URL), ask crawlers to stay out. Crawlers only read
// this file at the top of a domain, so it matters once the site has its own address.
export default defineEventHandler(event => {
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  const { siteUrl, indexable } = useRuntimeConfig(event).public
  const site = String(siteUrl || '').replace(/\/$/, '')
  if (!site || !indexable) return 'User-agent: *\nDisallow: /\n'
  return `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`
})
