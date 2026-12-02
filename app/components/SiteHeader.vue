<script setup lang="ts">
import { SERVICES } from '~/data/services'

const open = ref(false)
const route = useRoute()
const base = useRuntimeConfig().app.baseURL

// Close the menu whenever the visitor moves to another page.
watch(() => route.fullPath, () => (open.value = false))

// A soft shadow appears once the page has been scrolled.
const scrolled = ref(false)
// Pressing "/" anywhere (outside a text box) opens the search page.
const router = useRouter()
onMounted(() => {
  const key = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null
    if (e.key !== '/' || e.metaKey || e.ctrlKey || t?.closest('input, textarea, select, [contenteditable]')) return
    e.preventDefault()
    router.push('/search/')
  }
  window.addEventListener('keydown', key)
  onBeforeUnmount(() => window.removeEventListener('keydown', key))
})

onMounted(() => {
  const update = () => (scrolled.value = window.scrollY > 8)
  update()
  window.addEventListener('scroll', update, { passive: true })
  onBeforeUnmount(() => window.removeEventListener('scroll', update))
})

const links = [
  { to: '/for-business/', label: 'For business' },
  { to: '/pricing/', label: 'Pricing' },
  { to: '/guides/', label: 'Guides' },
  { to: '/about/', label: 'About' },
  { to: '/contact/', label: 'Contact' }
]
const mobileLinks = [
  { to: '/help-me-choose/', label: 'Help me choose' },
  { to: '/services/', label: 'Services' },
  ...links.slice(0, 3),
  { to: '/how-it-works/', label: 'How it works' },
  ...links.slice(3),
  { to: '/faq/', label: 'Questions' },
  { to: '/gallery/', label: 'Gallery' },
  { to: '/work-with-us/', label: 'Work with us' },
  { to: '/glossary/', label: 'Glossary' },
  { to: '/checklists/', label: 'Checklists' },
  { to: '/sw/', label: 'Kiswahili' }
]
</script>

<template>
  <header class="sticky top-0 z-40 border-b bg-white/90 backdrop-blur transition-shadow" :class="scrolled ? 'border-line shadow-md shadow-deep/5' : 'border-transparent'">
    <div class="wrap flex h-16 items-center justify-between gap-4">
      <NuxtLink to="/" class="flex shrink-0 items-center" aria-label="ELLLATECH Horizon Limited, home">
        <img :src="`${base}brand/ELLLATECH-lockup-horizontal-color.svg`" alt="ELLLATECH Horizon Limited" width="170" height="46" class="h-9 w-auto sm:h-10" />
      </NuxtLink>

      <nav class="hidden items-center gap-0.5 lg:flex" aria-label="Main">
        <div class="group relative">
          <NuxtLink to="/services/" class="flex items-center gap-1 rounded-full px-4 py-2 font-semibold text-deep hover:bg-mist">
            Services <Icon name="chevron" :size="16" class="transition group-hover:rotate-180 group-focus-within:rotate-180" />
          </NuxtLink>
          <div class="invisible absolute left-1/2 top-full z-50 w-[22rem] -translate-x-1/2 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
            <div class="rounded-3xl border border-line bg-white p-2 shadow-xl shadow-deep/10">
              <NuxtLink v-for="s in SERVICES" :key="s.slug" :to="`/services/${s.slug}/`" class="flex items-center gap-3 rounded-2xl p-3 hover:bg-mist">
                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" :class="s.tile === 'tr' ? 'bg-horizon text-night' : s.tile === 'bl' ? 'bg-deep text-white' : 'bg-soft text-night'"><Icon :name="s.icon" :size="22" /></span>
                <span><span class="block font-bold text-night">{{ s.name }}</span><span class="block text-sm text-ink-soft">{{ s.summary }}</span></span>
              </NuxtLink>
              <NuxtLink to="/services/" class="mt-1 flex items-center gap-2 rounded-2xl px-3 py-3 font-bold text-deep hover:bg-mist">All services <Icon name="arrow" :size="16" /></NuxtLink>
            </div>
          </div>
        </div>
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="rounded-full px-4 py-2 font-semibold text-deep hover:bg-mist">{{ l.label }}</NuxtLink>
        <NuxtLink to="/search/" class="ml-1 flex h-10 w-10 items-center justify-center rounded-full text-deep hover:bg-mist" aria-label="Search" title="Search (press /)"><Icon name="search" :size="21" /></NuxtLink>
        <NuxtLink to="/quote/" class="btn btn-primary ml-1 !min-h-0 !py-2">Get a quote</NuxtLink>
      </nav>

      <NuxtLink to="/search/" class="ml-auto flex h-11 w-11 items-center justify-center rounded-full text-deep hover:bg-mist lg:hidden" aria-label="Search"><Icon name="search" :size="23" /></NuxtLink>
      <button
        type="button"
        class="-ml-3 flex h-11 w-11 items-center justify-center rounded-full text-deep hover:bg-mist lg:hidden"
        :aria-expanded="open"
        aria-controls="mobile-menu"
        :aria-label="open ? 'Close menu' : 'Open menu'"
        @click="open = !open"
      >
        <Icon :name="open ? 'close' : 'menu'" :size="26" />
      </button>
    </div>

    <nav v-show="open" id="mobile-menu" class="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-line bg-white lg:hidden" aria-label="Main">
      <div class="wrap flex flex-col gap-1 py-3">
        <NuxtLink v-for="l in mobileLinks" :key="l.to" :to="l.to" class="rounded-xl px-3 py-3 text-lg font-semibold text-deep active:bg-mist">{{ l.label }}</NuxtLink>
        <NuxtLink to="/quote/" class="btn btn-primary mt-2">Get a quote</NuxtLink>
      </div>
    </nav>
  </header>
</template>
