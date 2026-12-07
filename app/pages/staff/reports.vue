<script setup lang="ts">
// Admins: how the business is doing over a period. Shop money, finished carpet and repair work,
// what sells, and which QR posters bring people in. Payments download as a CSV for the accountant.
import { formatKes } from '~~/server/utils/pricing'
import { formatDate } from '~/data/booking'
import { scanLabel } from '~/data/scan'

useSeoMeta({ title: 'Reports | ELLLATECH staff', robots: 'noindex, nofollow' })
const user = await requireStaffPage()
const { api } = useStaff()
const base = useRuntimeConfig().app.baseURL

interface Report {
  range: { from: string; to: string }
  takings: { byMethod: { method: string; count: number; cents: number }[]; byLine: { shop: number; carpet: number; repair: number }; totalCents: number }
  perDay: { day: string; cents: number }[]
  shop: {
    ordersPlaced: number; ordersCollected: number
    topProducts: { productId: number; name: string; quantity: number; cents: number }[]
  }
  carpets: { booked: number; completed: { count: number; cents: number; withoutPrice: number } }
  repairs: { booked: number; collected: { count: number; cents: number; withoutPrice: number }; quotesApproved: number; quotesDeclined: number }
  sources: { source: string; carpets: number; repairs: number; orders: number; total: number }[]
}

// Periods in Nairobi days.
const nairobi = (offsetDays = 0) => new Date(Date.now() + 3 * 3600_000 + offsetDays * 86400_000).toISOString().slice(0, 10)
const today = nairobi()
const monthStart = `${today.slice(0, 8)}01`
const lastMonthEnd = new Date(Date.parse(`${monthStart}T00:00:00Z`) - 86400_000).toISOString().slice(0, 10)
const presets = [
  { label: 'Today', from: today, to: today },
  { label: 'Last 7 days', from: nairobi(-6), to: today },
  { label: 'This month', from: monthStart, to: today },
  { label: 'Last month', from: `${lastMonthEnd.slice(0, 8)}01`, to: lastMonthEnd }
]
const from = ref(presets[1]!.from)
const to = ref(presets[1]!.to)
const report = ref<Report | null>(null)
const error = ref('')
const loading = ref(false)

async function load() {
  if (user.value?.role !== 'admin') return
  loading.value = true
  error.value = ''
  try {
    report.value = await api<Report>(`/api/staff/reports?${new URLSearchParams({ from: from.value, to: to.value })}`)
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    loading.value = false
  }
}
onMounted(load)
watch([from, to], load)
function pick(p: { from: string; to: string }) {
  from.value = p.from
  to.value = p.to
}

const csvUrl = computed(() => `${base}api/staff/reports/payments.csv?${new URLSearchParams({ from: from.value, to: to.value })}`)
const maxDay = computed(() => Math.max(1, ...(report.value?.perDay.map(d => d.cents) ?? [0])))
const METHOD_TEXT: Record<string, string> = { mpesa_prompt: 'M-Pesa prompts', mpesa_counter: 'M-Pesa at counter', cash: 'Cash', refund: 'Refunds' }
const sourceName = (s: string) => (s ? `QR: ${scanLabel(s)}` : 'Not from a QR code')
const field = 'mt-1 block w-full rounded-xl border border-field bg-white px-3 py-2 text-night'
</script>

<template>
  <section v-if="user" class="wrap max-w-4xl py-6 sm:py-8">
    <h1 class="text-3xl">Reports</h1>

    <p v-if="user.role !== 'admin'" class="mt-6 rounded-3xl bg-white p-6 ring-1 ring-line text-ink-soft">Reports are for admins. Ask the owner if you need figures.</p>

    <template v-else>
      <!-- Period -->
      <div class="mt-4 flex flex-wrap items-end gap-3">
        <div class="flex flex-wrap gap-2" role="group" aria-label="Period">
          <button v-for="p in presets" :key="p.label" type="button" class="rounded-full px-4 py-2 text-sm font-semibold" :class="from === p.from && to === p.to ? 'bg-night text-white' : 'bg-mist text-night'" :aria-pressed="from === p.from && to === p.to" @click="pick(p)">{{ p.label }}</button>
        </div>
        <label class="text-sm font-semibold text-ink-soft">From <input v-model="from" type="date" :max="to" :class="field" /></label>
        <label class="text-sm font-semibold text-ink-soft">To <input v-model="to" type="date" :min="from" :max="today" :class="field" /></label>
      </div>

      <p v-if="error" role="alert" class="mt-4 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">{{ error }}</p>
      <p v-else-if="loading && !report" class="mt-10 text-ink-soft">Loading...</p>

      <template v-if="report">
        <p class="mt-4 text-ink-soft" aria-live="polite">{{ formatDate(report.range.from) }}<template v-if="report.range.to !== report.range.from"> to {{ formatDate(report.range.to) }}</template></p>

        <!-- Shop money -->
        <div class="mt-3 grid gap-4 md:grid-cols-[1fr_1.2fr]">
          <div class="rounded-3xl bg-night p-5 text-white sm:p-6">
            <h2 class="text-lg !text-white">Takings</h2>
            <p class="mt-1 text-4xl font-extrabold">{{ formatKes(report.takings.totalCents) }}</p>
            <dl class="mt-3 space-y-1 text-sm">
              <div class="flex justify-between"><dt class="text-lavender">Shop</dt><dd class="font-semibold">{{ formatKes(report.takings.byLine.shop) }}</dd></div>
              <div class="flex justify-between"><dt class="text-lavender">Carpet wash</dt><dd class="font-semibold">{{ formatKes(report.takings.byLine.carpet) }}</dd></div>
              <div class="flex justify-between"><dt class="text-lavender">Repairs</dt><dd class="font-semibold">{{ formatKes(report.takings.byLine.repair) }}</dd></div>
            </dl>
            <dl class="mt-3 space-y-1 border-t border-white/20 pt-3 text-sm">
              <div v-for="m in report.takings.byMethod" :key="m.method" class="flex justify-between"><dt class="text-lavender">{{ METHOD_TEXT[m.method] ?? m.method }} ({{ m.count }})</dt><dd class="font-semibold">{{ formatKes(m.cents) }}</dd></div>
            </dl>
            <p class="mt-3 text-sm text-lavender">{{ report.shop.ordersPlaced }} orders placed · {{ report.shop.ordersCollected }} collected</p>
            <a :href="csvUrl" class="btn mt-4 w-full bg-white !py-2.5 text-night hover:bg-mist" download>Download payments (CSV)</a>
          </div>

          <div v-if="report.perDay.length > 1" class="rounded-3xl bg-white p-5 ring-1 ring-line sm:p-6">
            <h2 class="text-lg">Takings by day</h2>
            <ul class="mt-3 max-h-72 space-y-1.5 overflow-y-auto pr-1">
              <li v-for="d in report.perDay" :key="d.day" class="grid grid-cols-[5.5rem_1fr_6.5rem] items-center gap-2 text-sm">
                <span class="text-ink-soft">{{ formatDate(d.day) }}</span>
                <span class="h-3 rounded-full bg-grouped"><span class="block h-3 rounded-full bg-deep" :style="{ width: `${Math.max(0, d.cents) / maxDay * 100}%` }" /></span>
                <span class="text-right font-semibold text-night">{{ formatKes(d.cents) }}</span>
              </li>
            </ul>
          </div>
        </div>

        <!-- Work done -->
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <div class="rounded-3xl bg-white p-5 ring-1 ring-line sm:p-6">
            <h2 class="flex items-center gap-2 text-lg"><Icon name="carpet" :size="20" class="text-deep" /> Carpet wash</h2>
            <dl class="mt-2 space-y-1">
              <div class="flex justify-between"><dt class="text-ink-soft">Booked</dt><dd class="font-bold text-night">{{ report.carpets.booked }}</dd></div>
              <div class="flex justify-between"><dt class="text-ink-soft">Completed</dt><dd class="font-bold text-night">{{ report.carpets.completed.count }}</dd></div>
              <div class="flex justify-between"><dt class="text-ink-soft">Value of completed work</dt><dd class="font-bold text-night">{{ formatKes(report.carpets.completed.cents) }}</dd></div>
            </dl>
            <p v-if="report.carpets.completed.withoutPrice" class="mt-2 text-sm font-semibold text-amber-900">{{ report.carpets.completed.withoutPrice }} completed without a final price, so not counted.</p>
          </div>
          <div class="rounded-3xl bg-white p-5 ring-1 ring-line sm:p-6">
            <h2 class="flex items-center gap-2 text-lg"><Icon name="wrench" :size="20" class="text-deep" /> Repairs</h2>
            <dl class="mt-2 space-y-1">
              <div class="flex justify-between"><dt class="text-ink-soft">Booked</dt><dd class="font-bold text-night">{{ report.repairs.booked }}</dd></div>
              <div class="flex justify-between"><dt class="text-ink-soft">Quotes approved · declined</dt><dd class="font-bold text-night">{{ report.repairs.quotesApproved }} · {{ report.repairs.quotesDeclined }}</dd></div>
              <div class="flex justify-between"><dt class="text-ink-soft">Collected</dt><dd class="font-bold text-night">{{ report.repairs.collected.count }}</dd></div>
              <div class="flex justify-between"><dt class="text-ink-soft">Value of collected work</dt><dd class="font-bold text-night">{{ formatKes(report.repairs.collected.cents) }}</dd></div>
            </dl>
            <p v-if="report.repairs.collected.withoutPrice" class="mt-2 text-sm font-semibold text-amber-900">{{ report.repairs.collected.withoutPrice }} collected without a final price, so not counted.</p>
          </div>
        </div>
        <p class="mt-2 text-sm text-ink-soft">Value of work is the final price of jobs finished in the period. The money for them is in takings, on the day it was paid.</p>

        <!-- What sells, and where people come from -->
        <div class="mt-4 grid gap-4 md:grid-cols-2">
          <div class="rounded-3xl bg-white p-5 ring-1 ring-line sm:p-6">
            <h2 class="text-lg">Best sellers</h2>
            <p v-if="!report.shop.topProducts.length" class="mt-2 text-ink-soft">No paid orders in this period.</p>
            <ol class="mt-2 space-y-1.5">
              <li v-for="p in report.shop.topProducts" :key="p.productId" class="flex justify-between gap-3"><span class="text-night">{{ p.quantity }} × {{ p.name }}</span><span class="shrink-0 font-semibold text-night">{{ formatKes(p.cents) }}</span></li>
            </ol>
          </div>
          <div class="rounded-3xl bg-white p-5 ring-1 ring-line sm:p-6">
            <h2 class="text-lg">Where customers came from</h2>
            <p v-if="!report.sources.length" class="mt-2 text-ink-soft">No bookings or orders in this period.</p>
            <table v-else class="mt-2 w-full text-sm">
              <thead><tr class="text-left text-ink-soft"><th class="py-1 font-semibold">Source</th><th class="py-1 text-right font-semibold">Carpets</th><th class="py-1 text-right font-semibold">Repairs</th><th class="py-1 text-right font-semibold">Orders</th></tr></thead>
              <tbody>
                <tr v-for="s in report.sources" :key="s.source" class="border-t border-line"><td class="py-1.5 font-semibold text-night">{{ sourceName(s.source) }}</td><td class="text-right">{{ s.carpets }}</td><td class="text-right">{{ s.repairs }}</td><td class="text-right">{{ s.orders }}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
    </template>
  </section>
</template>
