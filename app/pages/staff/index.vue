<script setup lang="ts">
// Staff home: what needs doing now across carpets, repairs and the shop. Every row opens the list
// it counts. Money that needs a person comes first.
import { formatKes } from '~~/server/utils/pricing'
import { formatDate } from '~/data/booking'

useSeoMeta({ title: 'Today | ELLLATECH staff', robots: 'noindex, nofollow' })
const user = await requireStaffPage()
const { api } = useStaff()
const NuxtLink = resolveComponent('NuxtLink')

interface Today {
  today: string
  carpets: { toConfirm: number; dueToday: number; ready: number }
  repairs: { dueToday: number; toQuote: number; waitingForCustomer: number; approved: number; ready: number }
  shop: { moneyToCheck: number; toPack: number; payAtShop: number; ready: number; lowStock: { id: number; name: string; stock: number }[] }
  newToday: { carpets: number; repairs: number; orders: number }
  takingsToday: { byMethod: { method: string; count: number; cents: number }[]; byLine: { shop: number; carpet: number; repair: number }; totalCents: number }
}
const t = ref<Today | null>(null)
const error = ref('')

async function load() {
  try {
    t.value = await api<Today>('/api/staff/today')
    error.value = ''
  } catch (err) {
    error.value = errorMessage(err)
  }
}
// Kept fresh while the screen is open at the counter.
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  if (!user.value) return
  load()
  timer = setInterval(load, 60_000)
})
onBeforeUnmount(() => clearInterval(timer))

const groups = computed(() => {
  const d = t.value
  if (!d) return []
  return [
    { title: 'Carpet wash', icon: 'carpet', rows: [
      { label: 'New bookings to confirm', n: d.carpets.toConfirm, to: '/staff/carpets/?status=received' },
      { label: 'Collecting or dropping off today', n: d.carpets.dueToday, to: '/staff/carpets/' },
      { label: 'Ready to return', n: d.carpets.ready, to: '/staff/carpets/?status=ready' }
    ] },
    { title: 'Repairs', icon: 'wrench', rows: [
      { label: 'Bringing a device in today', n: d.repairs.dueToday, to: '/staff/repairs/?status=received' },
      { label: 'Checked in, quote to send', n: d.repairs.toQuote, to: '/staff/repairs/?status=diagnosing' },
      { label: 'Quote approved, ready to repair', n: d.repairs.approved, to: '/staff/repairs/?status=quoted' },
      { label: 'Waiting for the customer to answer', n: d.repairs.waitingForCustomer, to: '/staff/repairs/?status=quoted' },
      { label: 'Ready to collect', n: d.repairs.ready, to: '/staff/repairs/?status=ready' }
    ] },
    { title: 'Shop', icon: 'bag', rows: [
      { label: 'Paid, to pack', n: d.shop.toPack, to: '/staff/orders/?status=paid' },
      { label: 'Paying when they collect', n: d.shop.payAtShop, to: '/staff/orders/?status=placed' },
      { label: 'Ready to collect', n: d.shop.ready, to: '/staff/orders/?status=ready' }
    ] }
  ]
})

// The four figures across the top. Money to check turns amber when there is any.
const headline = computed(() => {
  const d = t.value
  if (!d) return []
  const due = d.carpets.dueToday + d.repairs.dueToday
  const fresh = d.newToday.carpets + d.newToday.repairs + d.newToday.orders
  return [
    { label: 'Takings today', value: formatKes(d.takingsToday.totalCents), note: `${d.takingsToday.byMethod.reduce((n, m) => n + m.count, 0)} payments`, icon: 'receipt', to: '/staff/reports/', warn: false },
    { label: 'Jobs due today', value: String(due), note: `${d.carpets.dueToday} carpet, ${d.repairs.dueToday} repair`, icon: 'clock', to: '/staff/carpets/', warn: false },
    { label: 'Money to check', value: String(d.shop.moneyToCheck), note: d.shop.moneyToCheck ? 'Needs a person' : 'Nothing waiting', icon: 'shield', to: '/staff/orders/?status=review', warn: d.shop.moneyToCheck > 0 },
    { label: 'New today', value: String(fresh), note: `${d.newToday.carpets} carpet, ${d.newToday.repairs} repair, ${d.newToday.orders} shop`, icon: 'plus', to: '', warn: false }
  ]
})

const METHOD_TEXT: Record<string, string> = { mpesa_prompt: 'M-Pesa prompts', mpesa_counter: 'M-Pesa at counter', cash: 'Cash', refund: 'Refunds' }
</script>

<template>
  <section v-if="user" class="wrap max-w-6xl py-6 sm:py-8">
    <h1 class="text-3xl">Today</h1>
    <p v-if="t" class="text-ink-soft">{{ formatDate(t.today) }}</p>
    <p v-if="error" role="alert" class="mt-4 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">{{ error }}</p>
    <p v-else-if="!t" class="mt-10 text-ink-soft">Loading...</p>

    <template v-if="t">
      <!-- Headline figures -->
      <ul class="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <li v-for="h in headline" :key="h.label">
          <component :is="h.to ? NuxtLink : 'div'" :to="h.to || undefined" class="kpi flex h-full flex-col gap-2 !p-4 transition sm:!p-5" :class="[h.to ? 'hover:border-deep' : '', h.warn ? '!border-amber-300 !bg-amber-50' : '']">
            <span class="flex items-center justify-between gap-2">
              <span class="text-sm font-semibold" :class="h.warn ? 'text-amber-950' : 'text-ink-soft'">{{ h.label }}</span>
              <span class="kpi-icon !h-9 !w-9" :class="h.warn ? '!bg-amber-200 !text-amber-950' : ''"><Icon :name="h.icon" :size="18" /></span>
            </span>
            <span class="text-2xl font-semibold tracking-tight sm:text-3xl" :class="h.warn ? 'text-amber-950' : 'text-night'">{{ h.value }}</span>
            <span class="text-xs sm:text-sm" :class="h.warn ? 'font-semibold text-amber-900' : 'text-ink-soft'">{{ h.note }}</span>
          </component>
        </li>
      </ul>

      <div class="grid gap-x-6 lg:grid-cols-2">
      <div v-for="g in groups" :key="g.title" class="mt-6">
        <h2 class="flex items-center gap-2 text-lg"><Icon :name="g.icon" :size="20" class="text-deep" /> {{ g.title }}</h2>
        <ul class="mt-2 overflow-hidden rounded-3xl bg-white ring-1 ring-line">
          <li v-for="(r, i) in g.rows" :key="r.label" :class="i > 0 ? 'border-t border-line' : ''">
            <NuxtLink :to="r.to" class="flex min-h-14 items-center gap-3 px-5 py-3 hover:bg-grouped active:bg-mist">
              <span class="flex-1" :class="r.n ? 'font-semibold text-night' : 'text-ink-soft'">{{ r.label }}</span>
              <span class="min-w-8 rounded-full px-2.5 py-0.5 text-center font-bold" :class="r.n ? 'bg-deep text-white' : 'bg-grouped text-ink-soft'">{{ r.n }}</span>
              <Icon name="chevron-right" :size="18" class="text-ink-soft" />
            </NuxtLink>
          </li>
        </ul>
      </div>

      <!-- Stock running out -->
      <div v-if="t.shop.lowStock.length" class="mt-6">
        <h2 class="text-lg">Running low</h2>
        <ul class="mt-2 overflow-hidden rounded-3xl bg-white ring-1 ring-line">
          <li v-for="(p, i) in t.shop.lowStock" :key="p.id" :class="i > 0 ? 'border-t border-line' : ''">
            <NuxtLink to="/staff/products/" class="flex min-h-12 items-center gap-3 px-5 py-2.5 hover:bg-grouped">
              <span class="flex-1 text-night">{{ p.name }}</span>
              <span class="font-bold" :class="p.stock === 0 ? 'text-red-700' : 'text-amber-900'">{{ p.stock === 0 ? 'Sold out' : `${p.stock} left` }}</span>
            </NuxtLink>
          </li>
        </ul>
      </div>

      </div>

      <!-- Where today's money came from -->
      <div class="mt-6">
        <div class="rounded-3xl bg-night p-5 text-white">
          <h2 class="text-lg !text-white">Takings today, by method and line</h2>
          <dl class="mt-2 space-y-1 text-sm">
            <div v-for="m in t.takingsToday.byMethod" :key="m.method" class="flex justify-between"><dt class="text-lavender">{{ METHOD_TEXT[m.method] ?? m.method }} ({{ m.count }})</dt><dd class="font-semibold">{{ formatKes(m.cents) }}</dd></div>
          </dl>
          <dl class="mt-2 space-y-1 border-t border-white/20 pt-2 text-sm">
            <div class="flex justify-between"><dt class="text-lavender">Shop</dt><dd class="font-semibold">{{ formatKes(t.takingsToday.byLine.shop) }}</dd></div>
            <div class="flex justify-between"><dt class="text-lavender">Carpet wash</dt><dd class="font-semibold">{{ formatKes(t.takingsToday.byLine.carpet) }}</dd></div>
            <div class="flex justify-between"><dt class="text-lavender">Repairs</dt><dd class="font-semibold">{{ formatKes(t.takingsToday.byLine.repair) }}</dd></div>
          </dl>
        </div>
      </div>
    </template>
  </section>
</template>
