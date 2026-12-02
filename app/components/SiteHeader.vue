<script setup lang="ts">
const open = ref(false)
const route = useRoute()
const contact = useContact()
const base = useRuntimeConfig().app.baseURL

// Close the menu whenever the visitor moves to another page.
watch(() => route.fullPath, () => (open.value = false))

const links = [
  { to: '/#services', label: 'Services' },
  { to: '/about/', label: 'About' },
  { to: '/contact/', label: 'Contact' }
]
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
    <div class="wrap flex h-16 items-center justify-between gap-4">
      <NuxtLink to="/" class="flex shrink-0 items-center" aria-label="ELLLATECH Horizon Limited, home">
        <img :src="`${base}brand/ELLLATECH-lockup-horizontal-color.svg`" alt="ELLLATECH Horizon Limited" width="170" height="46" class="h-9 w-auto sm:h-10" />
      </NuxtLink>

      <nav class="hidden items-center gap-1 md:flex" aria-label="Main">
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="rounded-full px-4 py-2 font-semibold text-deep hover:bg-mist">{{ l.label }}</NuxtLink>
        <a v-if="contact.hasWhatsapp" :href="contact.whatsapp()" class="btn btn-primary ml-2 !min-h-0 !py-2" target="_blank" rel="noopener">
          <Icon name="whatsapp" :size="18" /> WhatsApp us
        </a>
        <NuxtLink v-else to="/contact/" class="btn btn-primary ml-2 !min-h-0 !py-2">Get in touch</NuxtLink>
      </nav>

      <button
        type="button"
        class="flex h-11 w-11 items-center justify-center rounded-full text-deep hover:bg-mist md:hidden"
        :aria-expanded="open"
        aria-controls="mobile-menu"
        :aria-label="open ? 'Close menu' : 'Open menu'"
        @click="open = !open"
      >
        <Icon :name="open ? 'close' : 'menu'" :size="26" />
      </button>
    </div>

    <nav v-show="open" id="mobile-menu" class="border-t border-line bg-white md:hidden" aria-label="Main">
      <div class="wrap flex flex-col gap-1 py-3">
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="rounded-xl px-3 py-3 text-lg font-semibold text-deep active:bg-mist">{{ l.label }}</NuxtLink>
        <a v-if="contact.hasWhatsapp" :href="contact.whatsapp()" class="btn btn-primary mt-2" target="_blank" rel="noopener">
          <Icon name="whatsapp" :size="20" /> WhatsApp us
        </a>
        <NuxtLink v-else to="/contact/" class="btn btn-primary mt-2">Get in touch</NuxtLink>
      </div>
    </nav>
  </header>
</template>
