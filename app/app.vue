<script setup lang="ts">
const site = useSiteUrl()
const contact = useContact()
const base = useRuntimeConfig().app.baseURL
const verification = String(useRuntimeConfig().public.googleVerification || '')
// The staff area has its own workspace (sidebar and slim bar) instead of the public header, footer and
// phone buttons; its sign-in page stands on its own.
const route = useRoute()
const online = useRuntimeConfig().public.bookingApi
const staffArea = computed(() => route.path.startsWith('/staff'))
const staffSignIn = computed(() => /^\/staff\/login\/?$/.test(route.path))
// Booking and shop pages have their own bar at the bottom (price, checkout), so the phone's
// Call / WhatsApp / quote bar stays out of the way there.
const ownBottomBar = computed(() => /^\/(book|shop)\//.test(route.path))

useHead({ link: [{ rel: 'manifest', href: `${base}site.webmanifest` }] })
if (verification) useSeoMeta({ googleSiteVerification: verification })
useJsonLd('organization', organizationData(site, { phone: contact.hasPhone ? contact.phoneLabel : '', email: contact.email }))
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a href="#main" class="sr-only z-50 rounded-full bg-night px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
    <template v-if="staffArea">
      <main v-if="staffSignIn" id="main" class="flex-1"><NuxtPage /></main>
      <StaffShell v-else>
        <main id="main"><NuxtPage /></main>
      </StaffShell>
    </template>
    <template v-else>
      <SiteHeader />
      <main id="main" class="flex-1">
        <NuxtPage />
      </main>
    </template>
    <SiteFooter v-if="!staffArea" />
    <div v-if="!staffArea && !ownBottomBar" class="print:hidden">
      <MobileActions />
      <BookSheet v-if="online" />
    </div>
  </div>
</template>
