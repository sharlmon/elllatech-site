import tailwindcss from '@tailwindcss/vite'

// ELLLATECH HORIZON LIMITED: company website, built as a static site (GitHub Pages).
//
// Contact details and the web address are set at build time (repository variables), so nothing
// personal is stored in the code. Until NUXT_PUBLIC_SITE_URL is set (that is, until the .com domain
// is live) every page asks search engines not to index it.
const baseURL = process.env.NUXT_APP_BASE_URL ?? '/'
const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL ?? '').replace(/\/$/, '')
// The Node server, where bookings and accounts live. Its pages show who is signed in, so none of them
// can be built ahead of time (that would freeze them as signed out). GitHub Pages has no accounts.
const bookingServer = process.env.NUXT_PUBLIC_BOOKING_API === '1'

// Security headers for every response from the Node server, pages built ahead of time included
// (those are served as static files and skip server middleware). GitHub Pages cannot set headers.
// Strict-Transport-Security is added by the reverse proxy once the domain has HTTPS. Script sources
// are not locked down yet because Nuxt adds inline scripts: an open item in docs/SECURITY.md.
const securityHeaders = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'content-security-policy': "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'"
}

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
      // Decided when the site is built: a test build stays hidden from search engines even on a server
      // whose settings already name the real address.
      indexable: Boolean(siteUrl),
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
      bookingApi: bookingServer,
      googleVerification: process.env.NUXT_PUBLIC_GOOGLE_VERIFICATION ?? '',
      // The Google "web" client id for Sign in with Google. Empty hides the Google button.
      googleClientId: process.env.NUXT_PUBLIC_GOOGLE_CLIENT_ID ?? ''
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
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: 'ELLLATECH' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'referrer', content: 'strict-origin-when-cross-origin' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' }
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
    '/**': { headers: securityHeaders },
    // Pictures and the water keep their names when replaced, so phones hold them for a week, not for ever.
    ...Object.fromEntries(['/photos/**', '/brand/**', '/lagoon/**', '/qr/**'].map(path => [path, { headers: { 'cache-control': 'public, max-age=604800, stale-while-revalidate=86400' } }])),
    '/api/**': { headers: { 'cache-control': 'no-store' } },
    '/track/**': { ssr: false, headers: { 'x-robots-tag': 'noindex' } },
    '/staff/**': { ssr: false, headers: { 'x-robots-tag': 'noindex' } },
    // The Kiswahili page was removed; old links land on the home page.
    '/sw/': { redirect: baseURL },
    // Only carpets are washed. Old laundry links land on the carpet wash pages.
    '/services/laundry/': { redirect: baseURL + 'services/carpet/' },
    '/services/laundry/carpet-wash/': { redirect: baseURL + 'services/carpet/carpet-wash/' },
    '/services/laundry/everyday-laundry/': { redirect: baseURL + 'services/carpet/' },
    '/guides/reading-care-labels/': { redirect: baseURL + 'guides/looking-after-your-carpets/' }
  },
  nitro: {
    // Scripts and styles are squeezed once at build time and sent that way.
    compressPublicAssets: { gzip: true, brotli: true },
    prerender: {
      crawlLinks: !bookingServer,
      routes: bookingServer ? [] : ['/', '/karibu', '/posters', '/book/carpet', '/book/repair', '/shop', '/track', '/services', '/for-business', '/how-it-works', '/about', '/contact', '/quote', '/faq', '/privacy', '/credits', '/pricing', '/guides', '/glossary', '/checklists', '/sw', '/help-me-choose', '/search', '/site-map', '/gallery', '/work-with-us', '/services/laundry', '/services/laundry/carpet-wash', '/services/laundry/everyday-laundry', '/guides/reading-care-labels', '/sitemap.xml', '/robots.txt'],
      failOnError: true
    }
  },
  typescript: { strict: true }
})
