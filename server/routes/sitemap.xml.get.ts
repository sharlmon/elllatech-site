import { SERVICES } from '../../app/data/services'
import { GUIDES } from '../../app/data/guides'
import { OFFERINGS } from '../../app/data/offerings'

export default defineEventHandler(event => {
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  const site = String(useRuntimeConfig(event).public.siteUrl || '').replace(/\/$/, '')
  const paths = [
    '/',
    '/karibu/',
    '/services/',
    '/for-business/',
    '/how-it-works/',
    '/about/',
    '/quote/',
    '/faq/',
    '/contact/',
    '/privacy/',
    '/credits/',
    '/pricing/',
    '/guides/',
    '/glossary/',
    '/checklists/',
    '/sw/',
    '/help-me-choose/',
    '/site-map/',
    ...OFFERINGS.map(o => `/services/${o.service}/${o.slug}/`),
    '/gallery/',
    '/work-with-us/',
    ...SERVICES.map(s => `/services/${s.slug}/`),
    ...GUIDES.map(g => `/guides/${g.slug}/`)
  ]
  const urls = paths.map(p => `  <url><loc>${site}${p}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
})
