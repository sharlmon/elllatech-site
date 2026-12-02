<script setup lang="ts">
const site = useSiteUrl()
const contact = useContact()
const base = useRuntimeConfig().app.baseURL
const verification = String(useRuntimeConfig().public.googleVerification || '')

useHead({ link: [{ rel: 'manifest', href: `${base}site.webmanifest` }] })
if (verification) useSeoMeta({ googleSiteVerification: verification })
useJsonLd('organization', organizationData(site, { phone: contact.hasPhone ? contact.phoneLabel : '', email: contact.email }))
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a href="#main" class="sr-only z-50 rounded-full bg-night px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
    <SiteHeader />
    <main id="main" class="flex-1">
      <NuxtPage />
    </main>
    <SiteFooter />
    <div class="print:hidden">
      <MobileActions />
      <BackToTop />
    </div>
  </div>
</template>
