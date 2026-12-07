<script setup lang="ts">
const site = useSiteUrl()
const contact = useContact()
const base = useRuntimeConfig().app.baseURL
const verification = String(useRuntimeConfig().public.googleVerification || '')
// The staff dashboard has its own slim bar instead of the public header, footer and phone buttons.
const route = useRoute()
const staffArea = computed(() => route.path.startsWith('/staff'))

useHead({ link: [{ rel: 'manifest', href: `${base}site.webmanifest` }] })
if (verification) useSeoMeta({ googleSiteVerification: verification })
useJsonLd('organization', organizationData(site, { phone: contact.hasPhone ? contact.phoneLabel : '', email: contact.email }))
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a href="#main" class="sr-only z-50 rounded-full bg-night px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
    <StaffBar v-if="staffArea" />
    <SiteHeader v-else />
    <main id="main" class="flex-1">
      <NuxtPage />
    </main>
    <SiteFooter v-if="!staffArea" />
    <div v-if="!staffArea" class="print:hidden">
      <MobileActions />
      <BackToTop />
    </div>
  </div>
</template>
