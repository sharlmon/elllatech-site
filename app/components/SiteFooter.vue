<script setup lang="ts">
// A short footer: the name, one row of the pages people look for, and how to reach us. Everything
// else is one tap away on "All pages" and in search.
const contact = useContact()
const year = new Date().getFullYear()

const links = [
  { to: '/services/', label: 'Services' },
  { to: '/pricing/', label: 'Pricing' },
  { to: '/shop/', label: 'Shop' },
  { to: '/track/', label: 'Track' },
  { to: '/faq/', label: 'Questions' },
  { to: '/about/', label: 'About' },
  { to: '/contact/', label: 'Contact' }
]
</script>

<template>
  <footer class="border-t border-line bg-white text-ink-soft">
    <div class="wrap flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between md:py-9">
      <NuxtLink to="/" class="shrink-0" aria-label="ELLLATECH Horizon Limited, home"><BrandLogo /></NuxtLink>

      <nav aria-label="Footer" class="md:order-none">
        <ul class="flex flex-wrap gap-x-6 gap-y-2 font-medium">
          <li v-for="l in links" :key="l.to"><NuxtLink :to="l.to" class="hover:text-deep">{{ l.label }}</NuxtLink></li>
        </ul>
      </nav>

      <ul v-if="contact.hasAny" class="flex gap-2" aria-label="Contact">
        <li v-if="contact.hasWhatsapp"><a :href="contact.whatsapp()" target="_blank" rel="noopener" class="grid h-11 w-11 place-items-center rounded-full bg-grouped text-night transition hover:bg-mist" aria-label="WhatsApp"><Icon name="whatsapp" :size="20" /></a></li>
        <li v-if="contact.hasPhone"><a :href="contact.phoneHref" class="grid h-11 w-11 place-items-center rounded-full bg-grouped text-night transition hover:bg-mist" :aria-label="`Call ${contact.phoneLabel}`"><Icon name="phone" :size="20" /></a></li>
        <li v-if="contact.hasEmail"><a :href="contact.emailHref" class="grid h-11 w-11 place-items-center rounded-full bg-grouped text-night transition hover:bg-mist" aria-label="Email us"><Icon name="mail" :size="20" /></a></li>
      </ul>
    </div>
    <div class="border-t border-line">
      <p class="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 pb-28 text-sm md:pb-4 md:!pr-24">
        <span>&copy; {{ year }} ELLLATECH HORIZON LIMITED</span>
        <span class="flex gap-5">
          <NuxtLink to="/privacy/" class="hover:text-deep">Privacy</NuxtLink>
          <NuxtLink to="/credits/" class="hover:text-deep">Photo credits</NuxtLink>
          <NuxtLink to="/site-map/" class="hover:text-deep">All pages</NuxtLink>
        </span>
      </p>
    </div>
  </footer>
</template>
