<script setup lang="ts">
import { SERVICES } from '~/data/services'

const open = ref(false)
const route = useRoute()
const base = useRuntimeConfig().app.baseURL

// Close the menu whenever the visitor moves to another page, and with Escape.
watch(() => route.fullPath, () => (open.value = false))

// Pressing "/" anywhere (outside a text box) opens the search page.
const router = useRouter()
onMounted(() => {
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') open.value = false
    const t = e.target as HTMLElement | null
    if (e.key !== '/' || e.metaKey || e.ctrlKey || t?.closest('input, textarea, select, [contenteditable]')) return
    e.preventDefault()
    router.push('/search/')
  }
  window.addEventListener('keydown', key)
  onBeforeUnmount(() => window.removeEventListener('keydown', key))
})

const links = [
  { to: '/shop/', label: 'Shop' },
  { to: '/for-business/', label: 'For business' },
  { to: '/pricing/', label: 'Pricing' },
  { to: '/guides/', label: 'Guides' },
  { to: '/about/', label: 'About' },
  { to: '/contact/', label: 'Contact' }
]
const mobileLinks = [
  { to: '/help-me-choose/', label: 'Help me choose', icon: 'check' },
  { to: '/services/', label: 'Services', icon: 'digital' },
  { to: '/shop/', label: 'Shop', icon: 'bag' },
  { to: '/track/', label: 'Track a booking or order', icon: 'clock' },
  { to: '/for-business/', label: 'For business', icon: 'chart' },
  { to: '/pricing/', label: 'Pricing', icon: 'tag' },
  { to: '/how-it-works/', label: 'How it works', icon: 'list' },
  { to: '/guides/', label: 'Guides', icon: 'book' },
  { to: '/about/', label: 'About', icon: 'info' },
  { to: '/contact/', label: 'Contact', icon: 'phone' },
  { to: '/faq/', label: 'Questions', icon: 'question' },
  { to: '/gallery/', label: 'Gallery', icon: 'image' },
  { to: '/work-with-us/', label: 'Work with us', icon: 'users' },
  { to: '/sw/', label: 'Kiswahili', icon: 'globe' }
]
// Only the closest match lights up: on /services/ict/ that is Services.
const isCurrent = (to: string) => route.path === to || (to !== '/' && route.path.startsWith(to))
</script>

<template>
  <header class="site-header material-bar">
    <div class="wrap site-header__inner">
      <NuxtLink to="/" class="flex shrink-0 items-center" aria-label="ELLLATECH Horizon Limited, home">
        <img :src="`${base}brand/ELLLATECH-logo.svg`" alt="ELLLATECH Horizon Limited" width="160" height="70" class="h-12 w-auto sm:h-[3.4rem]" />
      </NuxtLink>

      <nav class="hidden items-center gap-1 xl:flex" aria-label="Main">
        <div class="group relative">
          <NuxtLink to="/services/" class="nav-pill !flex items-center gap-1" :class="{ 'nav-pill--active': isCurrent('/services/') }">
            Services <Icon name="chevron" :size="16" class="transition group-hover:rotate-180 group-focus-within:rotate-180" />
          </NuxtLink>
          <div class="invisible absolute left-1/2 top-full z-50 w-[22rem] -translate-x-1/2 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
            <div class="rounded-2xl border border-line bg-white p-2 shadow-[0_18px_55px_rgb(11_37_69/12%)]">
              <NuxtLink v-for="s in SERVICES" :key="s.slug" :to="`/services/${s.slug}/`" class="flex items-center gap-3 rounded-xl p-3 hover:bg-grouped">
                <span class="kpi-icon"><Icon :name="s.icon" :size="21" /></span>
                <span><span class="block font-semibold text-night">{{ s.name }}</span><span class="block text-sm text-ink-soft">{{ s.summary }}</span></span>
              </NuxtLink>
              <NuxtLink to="/services/" class="mt-1 flex items-center gap-2 rounded-xl px-3 py-3 font-semibold text-deep hover:bg-grouped">All services <Icon name="arrow" :size="16" /></NuxtLink>
            </div>
          </div>
        </div>
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="nav-pill" :class="{ 'nav-pill--active': isCurrent(l.to) }">{{ l.label }}</NuxtLink>
      </nav>

      <div class="flex items-center gap-2">
        <NuxtLink to="/search/" class="menu-toggle hover:bg-grouped" aria-label="Search" title="Search (press /)"><Icon name="search" :size="20" /></NuxtLink>
        <NuxtLink to="/track/" class="btn btn-outline hidden !min-h-0 !py-2 md:inline-flex">Track</NuxtLink>
        <NuxtLink to="/quote/" class="btn btn-primary hidden !min-h-0 !py-2 sm:inline-flex">Get a quote</NuxtLink>
        <button
          type="button"
          class="menu-toggle xl:hidden"
          :aria-expanded="open"
          aria-controls="mobile-menu"
          :aria-label="open ? 'Close menu' : 'Open menu'"
          @click="open = !open"
        >
          <Icon :name="open ? 'close' : 'menu'" :size="22" />
        </button>
      </div>
    </div>

    <nav v-show="open" id="mobile-menu" class="max-h-[calc(100svh-78px)] overflow-y-auto border-t border-line bg-white xl:hidden" aria-label="Main">
      <div class="wrap grid gap-1 py-3 sm:grid-cols-2">
        <NuxtLink v-for="l in mobileLinks" :key="l.to" :to="l.to" class="sheet-link" :aria-current="isCurrent(l.to) ? 'page' : undefined">
          <span class="sheet-icon"><Icon :name="l.icon" :size="21" /></span>
          <span>{{ l.label }}</span>
          <Icon name="chevron-right" :size="18" class="text-ink-soft" />
        </NuxtLink>
        <NuxtLink to="/quote/" class="btn btn-primary mt-2 sm:col-span-2">Get a quote <Icon name="arrow-up-right" :size="18" /></NuxtLink>
      </div>
    </nav>
  </header>
</template>
