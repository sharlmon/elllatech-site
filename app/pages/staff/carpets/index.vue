<script setup lang="ts">
// Staff: all carpet wash bookings, newest first, filtered by status or searched.
import { formatKes } from '~~/server/utils/pricing'
import { STAFF_STATUS, formatDate, formatWhen, type BookingStatus } from '~/data/booking'

const STATUSES = Object.keys(STAFF_STATUS)

useSeoMeta({ title: 'Carpets | ELLLATECH staff', robots: 'noindex, nofollow' })
const user = await requireStaffPage()
const { api } = useStaff()

interface Row {
  id: number; reference: string; status: BookingStatus; customerName: string; phone: string; handover: 'pickup' | 'dropoff'; location: string
  preferredDate: string; preferredSlot: string; quoteOnly: boolean; estimateCents: number | null; finalPriceCents: number | null; createdAt: number; source: string
}
const initial = String(useRoute().query.status ?? '')
const status = ref<BookingStatus | ''>((STATUSES as readonly string[]).includes(initial) ? (initial as BookingStatus) : '')
const q = ref('')
const rows = ref<Row[]>([])
const counts = ref<Record<string, number>>({})
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const params = new URLSearchParams()
    if (status.value) params.set('status', status.value)
    if (q.value.trim()) params.set('q', q.value.trim())
    const res = await api<{ bookings: Row[]; counts: Record<string, number> }>(`/api/staff/bookings?${params}`)
    rows.value = res.bookings
    counts.value = res.counts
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

const tabs: (BookingStatus | '')[] = ['', 'received', 'confirmed', 'collected', 'washing', 'ready', 'completed', 'cancelled']
const chip: Record<BookingStatus, string> = {
  received: 'bg-horizon text-night', confirmed: 'bg-deep text-white', collected: 'bg-mist text-night', washing: 'bg-mist text-night',
  ready: 'bg-green-100 text-green-900', completed: 'bg-gray-100 text-gray-700', cancelled: 'bg-red-50 text-red-800'
}
const total = computed(() => Object.values(counts.value).reduce((a, b) => a + b, 0))
</script>

<template>
  <section v-if="user" class="wrap py-6 sm:py-8">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-3xl">Carpet wash bookings</h1>
      <input v-model="q" type="search" maxlength="40" placeholder="Search number, name or phone" class="w-full rounded-full border border-field px-4 py-2.5 sm:w-72" />
    </div>

    <div class="staff-filters mt-5 flex gap-2 overflow-x-auto pb-2">
      <button v-for="t in tabs" :key="t || 'all'" type="button" class="shrink-0 rounded-full px-4 py-2 text-sm font-semibold" :class="status === t ? 'bg-night text-white' : 'bg-mist text-night'" @click="status = t">
        {{ t ? STAFF_STATUS[t] : 'All' }} <span class="opacity-70">{{ t ? counts[t] ?? 0 : total }}</span>
      </button>
    </div>

    <p v-if="error" role="alert" class="mt-6 font-semibold text-red-700">{{ error }}</p>
    <p v-else-if="loading && !rows.length" class="mt-10 text-ink-soft">Loading...</p>
    <p v-else-if="!rows.length" class="mt-10 text-ink-soft">No bookings here.</p>

    <ul class="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      <li v-for="b in rows" :key="b.id">
        <NuxtLink :to="`/staff/bookings/${b.id}/`" class="block rounded-2xl border border-line bg-white p-4 transition hover:border-soft hover:shadow-md">
          <div class="flex items-center justify-between gap-2">
            <span class="code-chip text-sm">{{ b.reference }}</span>
            <span class="rounded-full px-2.5 py-1 text-xs font-bold" :class="chip[b.status]">{{ STAFF_STATUS[b.status] }}</span>
          </div>
          <p class="mt-2 font-semibold text-night">{{ b.customerName }}</p>
          <p class="text-sm text-ink-soft">{{ formatDate(b.preferredDate) }}, {{ b.preferredSlot }} · {{ b.handover === 'pickup' ? `Collect: ${b.location}` : 'Drop-off' }}</p>
          <div class="mt-2 flex items-center justify-between text-sm">
            <span class="font-bold text-night">
              <template v-if="b.finalPriceCents !== null">{{ formatKes(b.finalPriceCents) }}</template>
              <template v-else-if="b.estimateCents !== null">~{{ formatKes(b.estimateCents) }}</template>
              <template v-else-if="b.quoteOnly">Quote needed</template>
              <template v-else>No price yet</template>
            </span>
            <span class="text-ink-soft">{{ formatWhen(b.createdAt) }}<template v-if="b.source"> · QR {{ b.source }}</template></span>
          </div>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>
