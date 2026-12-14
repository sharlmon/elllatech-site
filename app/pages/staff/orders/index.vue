<script setup lang="ts">
// Staff: shop orders. Money that needs a person comes first.
import { formatKes } from '~~/server/utils/pricing'
import { formatWhen } from '~/data/booking'
import { STAFF_ORDER_STATUS, type OrderStatus } from '~/data/shop'

useSeoMeta({ title: 'Orders | ELLLATECH staff', robots: 'noindex, nofollow' })
const user = await requireStaffPage()
const { api } = useStaff()

interface Row { id: number; reference: string; status: OrderStatus; paymentMethod: 'mpesa' | 'shop'; customerName: string; totalCents: number; paidCents: number; needsReview: boolean; createdAt: number }
const initial = String(useRoute().query.status ?? '')
const status = ref<OrderStatus | '' | 'review'>(initial === 'review' || initial in STAFF_ORDER_STATUS ? (initial as OrderStatus | 'review') : '')
const q = ref('')
const rows = ref<Row[]>([])
const counts = ref<Record<string, number>>({})
const review = ref(0)
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const params = new URLSearchParams()
    if (status.value === 'review') params.set('review', '1')
    else if (status.value) params.set('status', status.value)
    if (q.value.trim()) params.set('q', q.value.trim())
    const res = await api<{ orders: Row[]; counts: Record<string, number>; review: number }>(`/api/staff/orders?${params}`)
    rows.value = res.orders
    counts.value = res.counts
    review.value = res.review
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    loading.value = false
  }
}
onMounted(() => {
  if (user.value) load()
})
watch(status, load)
let timer: ReturnType<typeof setTimeout> | undefined
watch(q, () => {
  clearTimeout(timer)
  timer = setTimeout(load, 300)
})

const tabs: OrderStatus[] = ['awaiting_payment', 'placed', 'paid', 'ready', 'collected', 'cancelled']
const chip: Record<OrderStatus, string> = {
  awaiting_payment: 'bg-amber-100 text-amber-900', placed: 'bg-horizon text-night', paid: 'bg-deep text-white',
  ready: 'bg-green-100 text-green-900', collected: 'bg-gray-100 text-gray-700', cancelled: 'bg-red-50 text-red-800'
}
const total = computed(() => Object.values(counts.value).reduce((a, b) => a + b, 0))
</script>

<template>
  <section v-if="user" class="wrap py-6 sm:py-8">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-3xl">Orders</h1>
      <input v-model="q" type="search" maxlength="40" placeholder="Search number, name or phone" class="w-full rounded-full border border-field px-4 py-2.5 sm:w-80" />
    </div>

    <button v-if="review" type="button" class="mt-4 flex w-full items-center gap-3 rounded-2xl bg-amber-100 px-4 py-3 text-left font-semibold text-amber-950" @click="status = 'review'">
      <Icon name="shield" :size="22" /> {{ review }} {{ review === 1 ? 'order has' : 'orders have' }} money to check
    </button>

    <div class="staff-filters mt-5 flex gap-2 overflow-x-auto pb-2">
      <button type="button" class="shrink-0 rounded-full px-4 py-2 text-sm font-semibold" :class="status === '' ? 'bg-night text-white' : 'bg-mist text-night'" @click="status = ''">All <span class="opacity-70">{{ total }}</span></button>
      <button v-for="t in tabs" :key="t" type="button" class="shrink-0 rounded-full px-4 py-2 text-sm font-semibold" :class="status === t ? 'bg-night text-white' : 'bg-mist text-night'" @click="status = t">
        {{ STAFF_ORDER_STATUS[t] }} <span class="opacity-70">{{ counts[t] ?? 0 }}</span>
      </button>
    </div>

    <p v-if="error" role="alert" class="mt-6 font-semibold text-red-700">{{ error }}</p>
    <p v-else-if="loading && !rows.length" class="mt-10 text-ink-soft">Loading...</p>
    <p v-else-if="!rows.length" class="mt-10 text-ink-soft">No orders here.</p>

    <ul class="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      <li v-for="o in rows" :key="o.id">
        <NuxtLink :to="`/staff/orders/${o.id}/`" class="block rounded-2xl border bg-white p-4 transition hover:border-soft hover:shadow-md" :class="o.needsReview ? 'border-amber-400' : 'border-line'">
          <div class="flex items-center justify-between gap-2">
            <span class="code-chip text-sm">{{ o.reference }}</span>
            <span class="rounded-full px-2.5 py-1 text-xs font-bold" :class="chip[o.status]">{{ STAFF_ORDER_STATUS[o.status] }}</span>
          </div>
          <p class="mt-2 font-semibold text-night">{{ o.customerName }}</p>
          <p v-if="o.needsReview" class="text-sm font-bold text-amber-900">Money to check</p>
          <div class="mt-2 flex items-center justify-between gap-2 text-sm">
            <span class="font-bold text-night">{{ formatKes(o.totalCents) }} <span v-if="o.paidCents > 0 && o.paidCents !== o.totalCents" class="font-normal text-ink-soft">· paid {{ formatKes(o.paidCents) }}</span></span>
            <span class="shrink-0 text-ink-soft">{{ formatWhen(o.createdAt) }}</span>
          </div>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>
