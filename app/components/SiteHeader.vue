<script setup lang="ts">
const online = useRuntimeConfig().public.bookingApi
const base = useRuntimeConfig().app.baseURL
const open = ref(false)
const toggle = ref<HTMLButtonElement>()
const header = ref<HTMLElement>()
const route = useRoute()
const router = useRouter()
const links = [
  { to: '/services/', label: 'Services' },
  { to: '/shop/', label: 'Shop' },
  { to: '/how-it-works/', label: 'How it works' },
  { to: '/contact/', label: 'Contact' }
]
// The menu is grouped by what someone came to do: the four actions first, as large tiles.
const actions = [
  { to: '/book/', icon: 'rug', label: 'Carpet wash' },
  { to: '/book/repair/', icon: 'wrench', label: 'Device repair' },
  { to: '/shop/', icon: 'bag', label: 'Shop' },
  { to: '/track/', icon: 'box', label: 'Track a job' }
]
const groups = [
  { title: 'Services', links: [
    { to: '/services/laundry/', label: 'Laundry' },
    { to: '/services/fintech/', label: 'M-Pesa & banking' },
    { to: '/services/ict/', label: 'Phones & computers' },
    { to: '/for-business/', label: 'For business' }
  ] },
  { title: 'Help', links: [
    { to: '/how-it-works/', label: 'How it works' },
    { to: '/pricing/', label: 'Prices' },
    { to: '/quote/', label: 'Get a quote' },
    { to: '/contact/', label: 'Contact' }
  ] }
]
const small = [
  { to: '/guides/', label: 'Guides' },
  { to: '/about/', label: 'About' },
  { to: '/search/', label: 'Search' }
]
watch(() => route.fullPath, () => { open.value = false })
function outside(e: Event) {
  if (!header.value?.contains(e.target as Node)) open.value = false
}
function key(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) {
    open.value = false
    toggle.value?.focus()
  }
  if (e.key !== '/' || e.metaKey || e.ctrlKey || (e.target as HTMLElement)?.closest('input, textarea, select, [contenteditable]')) return
  e.preventDefault()
  router.push('/search/')
}
onMounted(() => {
  window.addEventListener('keydown', key)
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', key)
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})
</script>

<template>
  <header ref="header" class="lagoon-header">
    <div class="lagoon-width lagoon-row">
      <NuxtLink class="lagoon-brand" to="/" aria-label="ELLLATECH Horizon Limited, home">
        <img :src="base + 'brand/ELLLATECH-detailed.svg'" alt="" width="1254" height="1254" />
      </NuxtLink>
      <nav class="lagoon-nav" aria-label="Main">
        <NuxtLink v-for="link in links" :key="link.to" :to="link.to">{{ link.label }}</NuxtLink>
      </nav>
      <div class="lagoon-actions">
        <NuxtLink to="/track/"><Icon name="box" :size="21" /> Track<span class="lagoon-wide">&nbsp;a job</span></NuxtLink>
        <NuxtLink v-if="online" to="/account/" aria-label="Account" class="lagoon-account"><Icon name="user" :size="21" /><span class="lagoon-wide">Account</span></NuxtLink>
        <button ref="toggle" type="button" aria-controls="service-menu" :aria-expanded="open" :aria-label="open ? 'Close menu' : 'Open menu'" @click="open = !open">
          <Icon :name="open ? 'close' : 'menu'" :size="23" />
        </button>
      </div>
    </div>
    <nav v-show="open" id="service-menu" aria-label="All services and pages" @click="open = false">
      <ul class="menu-actions">
        <li v-for="a in actions" :key="a.to">
          <NuxtLink no-prefetch :to="a.to"><Icon :name="a.icon" :size="24" />{{ a.label }}</NuxtLink>
        </li>
      </ul>
      <div class="menu-groups">
        <div v-for="g in groups" :key="g.title">
          <p :id="`menu-${g.title}`">{{ g.title }}</p>
          <ul :aria-labelledby="`menu-${g.title}`">
            <li v-for="link in g.links" :key="link.to"><NuxtLink no-prefetch :to="link.to">{{ link.label }}</NuxtLink></li>
          </ul>
        </div>
      </div>
      <ul class="menu-small">
        <li v-for="link in small" :key="link.to"><NuxtLink no-prefetch :to="link.to">{{ link.label }}</NuxtLink></li>
      </ul>
    </nav>
  </header>
</template>
