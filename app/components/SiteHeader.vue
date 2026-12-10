<script setup lang="ts">
import { SERVICES } from '~/data/services'

const contact = useContact()
const open = useState('menu-open', () => false)
const route = useRoute()
const customer = useCustomer()
const online = useRuntimeConfig().public.bookingApi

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
// The phone menu: the four things people come to do as tiles, then a few plain links. Everything
// else is in the footer and in search.
const quick = [
  { to: '/book/carpet/', label: 'Carpet wash', icon: 'carpet' },
  { to: '/book/repair/', label: 'Repair', icon: 'wrench' },
  { to: '/shop/', label: 'Shop', icon: 'bag' },
  { to: '/track/', label: 'Track', icon: 'clock' }
]
const more = [
  { to: '/services/', label: 'Services' },
  { to: '/pricing/', label: 'Pricing' },
  { to: '/for-business/', label: 'For business' },
  { to: '/about/', label: 'About' },
  { to: '/contact/', label: 'Contact' }
]
// Only the closest match lights up: on /services/ict/ that is Services.
const isCurrent = (to: string) => route.path === to || (to !== '/' && route.path.startsWith(to))
</script>

<template>
  <header class="site-header material-bar">
    <div class="wrap site-header__inner">
      <NuxtLink to="/" class="flex shrink-0 items-center" aria-label="ELLLATECH Horizon Limited, home">
        <BrandLogo />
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
        <NuxtLink to="/search/" class="menu-toggle hidden hover:bg-grouped sm:grid" aria-label="Search" title="Search (press /)"><Icon name="search" :size="20" /></NuxtLink>
        <template v-if="online">
          <NuxtLink v-if="customer.user.value" to="/account/" class="btn btn-outline !min-h-0 !px-3 !py-2 whitespace-nowrap text-sm sm:text-base">{{ customer.user.value.name.split(' ')[0] }}</NuxtLink>
          <template v-else>
            <NuxtLink to="/account/" class="btn btn-outline !min-h-0 !px-3 !py-2 whitespace-nowrap text-sm sm:text-base">Sign in</NuxtLink>
            <NuxtLink :to="{ path: '/account/', query: { mode: 'signup' } }" class="btn btn-primary !min-h-0 !px-3 !py-2 whitespace-nowrap text-sm sm:text-base">Sign up</NuxtLink>
          </template>
        </template>
        <NuxtLink to="/track/" class="btn btn-outline hidden !min-h-0 !py-2 md:inline-flex">Track</NuxtLink>
        <NuxtLink to="/quote/" class="btn hidden !min-h-0 !py-2 sm:inline-flex" :class="online ? 'btn-outline' : 'btn-primary'">Get a quote</NuxtLink>
        <button
          type="button"
          class="menu-toggle hidden md:grid xl:hidden"
          :aria-expanded="open"
          aria-controls="mobile-menu"
          :aria-label="open ? 'Close menu' : 'Open menu'"
          @click="open = !open"
        >
          <Icon :name="open ? 'close' : 'menu'" :size="22" />
        </button>
      </div>
    </div>

    <nav v-show="open" id="mobile-menu" class="absolute inset-x-0 top-full max-h-[calc(100svh-64px)] overflow-y-auto border-t border-line bg-white pb-28 shadow-[0_30px_50px_-20px_rgb(11_37_69/35%)] xl:hidden" aria-label="Main">
      <div class="wrap max-w-xl py-4">
        <NuxtLink v-if="online" to="/account/" class="mb-3 flex min-h-14 items-center gap-3 rounded-2xl bg-night px-4 font-semibold text-white active:opacity-90">
          <Icon name="user" :size="22" /><span class="flex-1">{{ customer.user.value ? `My account · ${customer.user.value.name.split(' ')[0]}` : 'Sign in or make an account' }}</span><Icon name="chevron-right" :size="18" />
        </NuxtLink>
        <ul class="grid grid-cols-2 gap-2">
          <li v-for="q in quick" :key="q.to">
            <NuxtLink :to="q.to" class="flex min-h-[5.5rem] flex-col justify-center gap-2 rounded-2xl bg-grouped px-4 py-3 font-semibold text-night active:bg-mist" :class="{ 'ring-2 ring-deep': isCurrent(q.to) }">
              <span class="kpi-icon bg-white"><Icon :name="q.icon" :size="20" /></span>{{ q.label }}
            </NuxtLink>
          </li>
        </ul>
        <ul class="mt-3 divide-y divide-line">
          <li v-for="l in more" :key="l.to">
            <NuxtLink :to="l.to" class="flex min-h-12 items-center justify-between px-1 text-lg font-medium" :class="isCurrent(l.to) ? 'text-deep' : 'text-night'">
              {{ l.label }}<Icon name="chevron-right" :size="18" class="text-ink-soft" />
            </NuxtLink>
          </li>
        </ul>
        <div v-if="contact.hasPhone || contact.hasWhatsapp" class="mt-4 grid grid-cols-2 gap-2 md:hidden">
          <a v-if="contact.hasPhone" :href="contact.phoneHref" class="btn btn-outline"><Icon name="phone" :size="19" /> Call</a>
          <a v-if="contact.hasWhatsapp" :href="contact.whatsapp()" target="_blank" rel="noopener" class="btn btn-primary"><Icon name="whatsapp" :size="19" /> WhatsApp</a>
        </div>
        <!-- On phones the bar at the bottom of the screen already has "Get a quote". -->
        <NuxtLink to="/quote/" class="btn btn-primary mt-4 hidden w-full md:flex">Get a quote <Icon name="arrow-up-right" :size="18" /></NuxtLink>
      </div>
    </nav>
  </header>
</template>
