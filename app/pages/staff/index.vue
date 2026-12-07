<script setup lang="ts">
// Staff home: what needs doing now across carpets, repairs and the shop. Every row opens the list
// it counts. Money that needs a person comes first.
import { formatKes } from '~~/server/utils/pricing'
import { formatDate } from '~/data/booking'

useSeoMeta({ title: 'Today | ELLLATECH staff', robots: 'noindex, nofollow' })
const user = await requireStaffPage()
const { api } = useStaff()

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

const METHOD_TEXT: Record<string, string> = { mpesa_prompt: 'M-Pesa prompts', mpesa_counter: 'M-Pesa at counter', cash: 'Cash', refund: 'Refunds' }
</script>

<template>
  <section v-if="user" class="wrap max-w-3xl py-6 sm:py-8">
    <h1 class="text-3xl">Today</h1>
    <p v-if="t" class="text-ink-soft">{{ formatDate(t.today) }}</p>
    <p v-if="error" role="alert" class="mt-4 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">{{ error }}</p>
    <p v-else-if="!t" class="mt-10 text-ink-soft">Loading...</p>

    <template v-if="t">
      <!-- Money that needs a person -->
      <NuxtLink v-if="t.shop.moneyToCheck" to="/staff/orders/?status=review" class="mt-5 flex min-h-16 items-center gap-3 rounded-3xl bg-amber-100 px-5 py-4 font-bold text-amber-950 active:bg-amber-200">
        <Icon name="shield" :size="24" />
        <span class="flex-1">{{ t.shop.moneyToCheck }} {{ t.shop.moneyToCheck === 1 ? 'order has' : 'orders have' }} money to check</span>
        <Icon name="chevron-right" :size="20" />
      </NuxtLink>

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

      <!-- The day so far -->
      <div class="mt-6 grid gap-4 sm:grid-cols-2">
        <div class="rounded-3xl bg-white p-5 ring-1 ring-line">
          <h2 class="text-lg">New today</h2>
          <dl class="mt-2 space-y-1">
            <div class="flex justify-between"><dt class="text-ink-soft">Carpet bookings</dt><dd class="font-bold text-night">{{ t.newToday.carpets }}</dd></div>
            <div class="flex justify-between"><dt class="text-ink-soft">Repairs</dt><dd class="font-bold text-night">{{ t.newToday.repairs }}</dd></div>
            <div class="flex justify-between"><dt class="text-ink-soft">Shop orders</dt><dd class="font-bold text-night">{{ t.newToday.orders }}</dd></div>
          </dl>
        </div>
        <div class="rounded-3xl bg-night p-5 text-white">
          <h2 class="text-lg !text-white">Takings today</h2>
          <p class="mt-1 text-3xl font-extrabold">{{ formatKes(t.takingsToday.totalCents) }}</p>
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
