// Page titles, descriptions, canonical address, share previews and structured data.
// Until the real domain is set (NUXT_PUBLIC_SITE_URL), pages are marked noindex so a test address
// on github.io never competes with the .com later.
const NAME = 'ELLLATECH Horizon Limited'

export function useSiteUrl() {
  return String(useRuntimeConfig().public.siteUrl || '').replace(/\/$/, '')
}

export function usePageSeo(title: string, description: string, path?: string) {
  const route = useRoute()
  const site = useSiteUrl()
  const full = title.includes('ELLLATECH') ? title : `${title} | ELLLATECH`
  const slash = (p: string) => (p.endsWith('/') ? p : `${p}/`)
  const address = site ? `${site}${slash(path ?? route.path)}` : ''
  const image = site ? `${site}/og-default.png` : ''

  useSeoMeta({
    title: full,
    description,
    ogTitle: full,
    ogDescription: description,
    ogSiteName: NAME,
    ogLocale: 'en_KE',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    ...(address ? { ogUrl: address } : {}),
    ...(image ? { ogImage: image, twitterImage: image } : {}),
    robots: site ? 'index, follow' : 'noindex, nofollow'
  })
  if (address) useHead({ link: [{ rel: 'canonical', href: address }] })
}

/** Adds a JSON-LD block (structured data that search engines and AI assistants read). */
export function useJsonLd(id: string, data: Record<string, unknown>) {
  useHead({
    script: [{ key: id, type: 'application/ld+json', innerHTML: JSON.stringify(data) }]
  })
}

export function organizationData(site: string, contact: { phone?: string; email?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: NAME,
    alternateName: 'ELLLATECH',
    ...(site ? { url: site, logo: `${site}/brand/ELLLATECH-symbol-color.svg` } : {}),
    ...(contact.phone ? { telephone: contact.phone } : {}),
    ...(contact.email ? { email: contact.email } : {}),
    areaServed: 'KE',
    address: { '@type': 'PostalAddress', addressCountry: 'KE' }
  }
}

export function faqData(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(i => ({
      '@type': 'Question',
      name: i.question,
      acceptedAnswer: { '@type': 'Answer', text: i.answer }
    }))
  }
}
