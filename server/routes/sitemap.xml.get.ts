import { SERVICES } from '../../app/data/services'

export default defineEventHandler(event => {
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  const site = String(useRuntimeConfig(event).public.siteUrl || '').replace(/\/$/, '')
  const paths = [
    '/',
    '/services/',
    '/for-business/',
    '/how-it-works/',
    '/about/',
    '/quote/',
    '/faq/',
    '/contact/',
    '/privacy/',
    '/credits/',
    ...SERVICES.map(s => `/services/${s.slug}/`)
  ]
  const urls = paths.map(p => `  <url><loc>${site}${p}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
})
