<script setup lang="ts">
// Staff: all device repairs, newest first, filtered by status or searched.
import { formatKes } from '~~/server/utils/pricing'
import { formatDate, formatWhen } from '~/data/booking'
import { DEVICE_TEXT, PROBLEM_TEXT, STAFF_REPAIR_STATUS, type QuoteResponse, type RepairStatus } from '~/data/repair'

useSeoMeta({ title: 'Repairs | ELLLATECH staff', robots: 'noindex, nofollow' })
const user = await requireStaffPage()
const { api } = useStaff()

interface Row {
  id: number; reference: string; status: RepairStatus; customerName: string; deviceType: string; brand: string; model: string; problem: string
  preferredDate: string; quoteCents: number | null; quoteResponse: QuoteResponse; finalPriceCents: number | null; createdAt: number; source: string
}
const initial = String(useRoute().query.status ?? '')
const status = ref<RepairStatus | ''>(initial in STAFF_REPAIR_STATUS ? (initial as RepairStatus) : '')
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
    const res = await api<{ repairs: Row[]; counts: Record<string, number> }>(`/api/staff/repairs?${params}`)
    rows.value = res.repairs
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

const tabs: (RepairStatus | '')[] = ['', 'received', 'checked_in', 'diagnosing', 'quoted', 'repairing', 'ready', 'collected', 'cancelled']
const chip: Record<RepairStatus, string> = {
  received: 'bg-horizon text-night', checked_in: 'bg-deep text-white', diagnosing: 'bg-mist text-night', quoted: 'bg-amber-100 text-amber-900',
  repairing: 'bg-mist text-night', ready: 'bg-green-100 text-green-900', collected: 'bg-gray-100 text-gray-700', cancelled: 'bg-red-50 text-red-800'
}
const total = computed(() => Object.values(counts.value).reduce((a, b) => a + b, 0))
</script>

<template>
  <section v-if="user" class="wrap py-6 sm:py-8">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-3xl">Repairs</h1>
      <input v-model="q" type="search" maxlength="40" placeholder="Search number, name, phone or device" class="w-full rounded-full border border-field px-4 py-2.5 sm:w-80" />
    </div>

    <div class="staff-filters mt-5 flex gap-2 overflow-x-auto pb-2">
      <button v-for="t in tabs" :key="t || 'all'" type="button" class="shrink-0 rounded-full px-4 py-2 text-sm font-semibold" :class="status === t ? 'bg-night text-white' : 'bg-mist text-night'" @click="status = t">
        {{ t ? STAFF_REPAIR_STATUS[t] : 'All' }} <span class="opacity-70">{{ t ? counts[t] ?? 0 : total }}</span>
      </button>
    </div>

    <p v-if="error" role="alert" class="mt-6 font-semibold text-red-700">{{ error }}</p>
    <p v-else-if="loading && !rows.length" class="mt-10 text-ink-soft">Loading...</p>
    <p v-else-if="!rows.length" class="mt-10 text-ink-soft">No repairs here.</p>

    <ul class="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      <li v-for="r in rows" :key="r.id">
        <NuxtLink :to="`/staff/repairs/${r.id}/`" class="block rounded-2xl border border-line bg-white p-4 transition hover:border-soft hover:shadow-md">
          <div class="flex items-center justify-between gap-2">
            <span class="code-chip text-sm">{{ r.reference }}</span>
            <span class="rounded-full px-2.5 py-1 text-xs font-bold" :class="chip[r.status]">{{ STAFF_REPAIR_STATUS[r.status] }}</span>
          </div>
          <p class="mt-2 font-semibold text-night">{{ r.customerName }}</p>
          <p class="text-sm text-ink-soft">{{ [DEVICE_TEXT[r.deviceType], [r.brand, r.model].filter(Boolean).join(" "), PROBLEM_TEXT[r.problem]].filter(Boolean).join(" · ") }}</p>
          <div class="mt-2 flex items-center justify-between gap-2 text-sm">
            <span class="font-bold text-night">
              <template v-if="r.finalPriceCents !== null">{{ formatKes(r.finalPriceCents) }}</template>
              <template v-else-if="r.quoteCents !== null">
                Quote {{ formatKes(r.quoteCents) }}
                <span v-if="r.quoteResponse === 'approved'" class="ml-1 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-900">Approved</span>
                <span v-else-if="r.quoteResponse === 'declined'" class="ml-1 rounded-full bg-red-50 px-2 py-0.5 text-xs text-red-800">Declined</span>
                <span v-else class="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">Waiting</span>
              </template>
              <template v-else>Bringing it {{ formatDate(r.preferredDate) }}</template>
            </span>
            <span class="shrink-0 text-ink-soft">{{ formatWhen(r.createdAt) }}</span>
          </div>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>
