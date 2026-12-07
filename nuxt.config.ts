import tailwindcss from '@tailwindcss/vite'

// ELLLATECH HORIZON LIMITED: company website, built as a static site (GitHub Pages).
//
// Contact details and the web address are set at build time (repository variables), so nothing
// personal is stored in the code. Until NUXT_PUBLIC_SITE_URL is set (that is, until the .com domain
// is live) every page asks search engines not to index it.
const baseURL = process.env.NUXT_APP_BASE_URL ?? '/'
const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL ?? '').replace(/\/$/, '')

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  // Pages are served as folders: link straight to the slash address, with no redirect on the way.
  experimental: { defaults: { nuxtLink: { trailingSlash: 'append' } } },
  vite: { plugins: [tailwindcss()] },
  runtimeConfig: {
    public: {
      siteUrl,
      // Public contact details. Anything left empty is simply not shown.
      whatsappNumber: process.env.NUXT_PUBLIC_WHATSAPP_NUMBER ?? '',
      phone: process.env.NUXT_PUBLIC_PHONE ?? '',
      email: process.env.NUXT_PUBLIC_EMAIL ?? '',
      address: process.env.NUXT_PUBLIC_ADDRESS ?? '',
      // Shown on the QR landing page and the agent page, e.g. "Mon to Sat, 7am to 9pm".
      hours: process.env.NUXT_PUBLIC_HOURS ?? '',
      // The estate the shop serves, e.g. "Example Estate".
      estate: process.env.NUXT_PUBLIC_ESTATE ?? '',
      // '1' on the Node server, where the booking API runs. On GitHub Pages (no server) the booking
      // form sends the details by WhatsApp instead, and tracking and the staff pages are unavailable.
      bookingApi: process.env.NUXT_PUBLIC_BOOKING_API === '1',
      googleVerification: process.env.NUXT_PUBLIC_GOOGLE_VERIFICATION ?? ''
    }
  },
  app: {
    baseURL,
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'en-KE' },
      title: 'ELLLATECH Horizon Limited',
      meta: [
        { name: 'color-scheme', content: 'light' },
        { name: 'theme-color', content: '#0b2545' },
        { name: 'referrer', content: 'strict-origin-when-cross-origin' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' }
      ],
      link: [
        { rel: 'icon', href: `${baseURL}brand/ELLLATECH-symbol.svg`, type: 'image/svg+xml' },
        { rel: 'icon', href: `${baseURL}favicon-32.png`, type: 'image/png', sizes: '32x32' },
        { rel: 'apple-touch-icon', href: `${baseURL}apple-touch-icon.png` }
      ]
    }
  },
  // Tracking and staff pages are built in the browser only: nothing private is ever prerendered.
  routeRules: {
    '/track/**': { ssr: false, headers: { 'x-robots-tag': 'noindex' } },
    '/staff/**': { ssr: false, headers: { 'x-robots-tag': 'noindex' } }
  },
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/', '/karibu', '/posters', '/book/carpet', '/track', '/services', '/for-business', '/how-it-works', '/about', '/contact', '/quote', '/faq', '/privacy', '/credits', '/pricing', '/guides', '/glossary', '/checklists', '/sw', '/help-me-choose', '/search', '/site-map', '/gallery', '/work-with-us', '/sitemap.xml', '/robots.txt'],
      failOnError: true
    }
  },
  typescript: { strict: true }
})
