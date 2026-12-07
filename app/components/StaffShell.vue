<script setup lang="ts">
// The staff workspace: a navy sidebar with the work areas (a slide-in menu on phones), a slim bar on
// top with who is signed in, and the page on a pale background.
const { user, logout } = useStaff()
const route = useRoute()
const base = useRuntimeConfig().app.baseURL
const menuOpen = ref(false)
watch(() => route.path, () => (menuOpen.value = false))
onMounted(() => {
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape') menuOpen.value = false }
  window.addEventListener('keydown', key)
  onBeforeUnmount(() => window.removeEventListener('keydown', key))
})

const groups = computed(() => [
  { label: 'Work', items: [
    { to: '/staff/', label: 'Today', icon: 'home', also: [] as string[] },
    { to: '/staff/carpets/', label: 'Carpets', icon: 'carpet', also: ['/staff/bookings/'] },
    { to: '/staff/repairs/', label: 'Repairs', icon: 'wrench', also: [] }
  ] },
  { label: 'Shop', items: [
    { to: '/staff/orders/', label: 'Orders', icon: 'receipt', also: [] },
    { to: '/staff/products/', label: 'Products', icon: 'box', also: [] }
  ] },
  { label: 'Business', items: [
    ...(user.value?.role === 'admin' ? [{ to: '/staff/reports/', label: 'Reports', icon: 'chart', also: [] }] : []),
    { to: '/staff/settings/', label: 'Prices', icon: 'settings', also: [] }
  ] }
])
const path = computed(() => route.path.endsWith('/') ? route.path : `${route.path}/`)
const isActive = (item: { to: string; also: string[] }) =>
  item.to === '/staff/' ? path.value === '/staff/' : [item.to, ...item.also].some(p => path.value.startsWith(p))
</script>

<template>
  <div class="app-shell">
    <div v-if="menuOpen" class="app-backdrop" @click="menuOpen = false" />
    <aside id="staff-menu" class="app-sidebar" :class="{ 'app-sidebar--open': menuOpen }" aria-label="Staff menu">
      <div class="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <NuxtLink to="/staff/" class="flex items-center gap-3" aria-label="Today">
          <span class="grid h-11 w-11 place-items-center rounded-xl bg-white"><img :src="`${base}brand/ELLLATECH-symbol.svg`" alt="" width="36" height="36" class="h-8 w-8" /></span>
          <span class="leading-tight"><span class="block font-semibold tracking-wide text-white">ELLLATECH</span><span class="block text-xs uppercase tracking-[0.16em] text-[#8fa6c4]">Staff</span></span>
        </NuxtLink>
        <button type="button" class="app-only-small grid h-11 w-11 place-items-center rounded-xl text-white hover:bg-white/10" aria-label="Close menu" @click="menuOpen = false"><Icon name="close" :size="20" /></button>
      </div>
      <nav v-if="user" class="flex-1 overflow-y-auto px-3 py-4" aria-label="Staff">
        <div v-for="g in groups" :key="g.label" class="mb-4">
          <span class="app-nav-label">{{ g.label }}</span>
          <NuxtLink v-for="item in g.items" :key="item.to" :to="item.to" class="app-nav-link" :class="{ 'app-nav-link--active': isActive(item) }" :aria-current="isActive(item) ? 'page' : undefined">
            <Icon :name="item.icon" :size="19" />
            <span>{{ item.label }}</span>
          </NuxtLink>
        </div>
      </nav>
      <div class="border-t border-white/10 px-3 py-4">
        <NuxtLink to="/" class="app-nav-link"><Icon name="arrow-up-right" :size="19" /><span>Open the website</span></NuxtLink>
      </div>
    </aside>

    <div class="app-stage">
      <header class="app-header material-bar">
        <button type="button" class="menu-toggle app-only-small" aria-label="Open menu" aria-controls="staff-menu" :aria-expanded="menuOpen" @click="menuOpen = true"><Icon name="menu" :size="20" /></button>
        <div v-if="user" class="ml-auto flex min-w-0 items-center gap-3">
          <span class="flex min-w-0 items-center gap-2 text-sm">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mist text-deep"><Icon name="user" :size="18" /></span>
            <span class="min-w-0 leading-tight"><span class="block truncate font-semibold text-night">{{ user.username }}</span><span class="block text-xs text-ink-soft">{{ user.role === 'admin' ? 'Admin' : 'Staff' }}</span></span>
          </span>
          <button type="button" class="btn btn-outline !min-h-0 shrink-0 !px-4 !py-2 text-sm" @click="logout"><Icon name="logout" :size="17" /> Sign out</button>
        </div>
      </header>
      <div class="app-content"><slot /></div>
    </div>
  </div>
</template>
