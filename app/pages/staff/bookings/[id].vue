<script setup lang="ts">
import type { JobPayment } from '~/components/JobPayments.vue'
// Staff: one booking. Move it along, set the measured price, add notes, and contact the customer.
import { formatKes, totalSqft } from '~~/server/utils/pricing'
import { STATUS_FLOW, STAFF_STATUS, SLOT_TEXT, formatDate, formatWhen, statusText, type BookingStatus } from '~/data/booking'

useSeoMeta({ title: 'Booking | ELLLATECH staff', robots: 'noindex, nofollow' })
const user = await requireStaffPage()
const { api } = useStaff()
const route = useRoute()
const base = useRuntimeConfig().app.baseURL

interface Booking {
  id: number; reference: string; status: BookingStatus; customerName: string; phone: string; handover: 'pickup' | 'dropoff'; location: string
  preferredDate: string; preferredSlot: string; notes: string; source: string; quoteOnly: boolean; estimateCents: number | null; finalPriceCents: number | null
  paidCents: number; payments: JobPayment[]
  createdAt: number; items: { lengthFt: number; widthFt: number; label: string }[]
  events: { kind: string; status: string | null; priceCents: number | null; at: number; note?: string; by?: string | null }[]
}
const b = ref<Booking | null>(null)
const error = ref('')
const saving = ref(false)
const priceKes = ref<number | null>(null)
const note = ref('')

async function load() {
  try {
    b.value = await api<Booking>(`/api/staff/bookings/${encodeURIComponent(String(route.params.id))}`)
    priceKes.value = b.value.finalPriceCents !== null ? b.value.finalPriceCents / 100 : null
  } catch (err) {
    error.value = (err as { statusCode?: number }).statusCode === 404 ? 'Booking not found.' : errorMessage(err)
  }
}
onMounted(() => {
  if (user.value) load()
})

async function save(change: { status?: BookingStatus; finalPriceCents?: number; note?: string }) {
  if (!b.value) return
  saving.value = true
  error.value = ''
  try {
    b.value = await api<Booking>(`/api/staff/bookings/${b.value.id}`, { method: 'PATCH', body: change })
    priceKes.value = b.value.finalPriceCents !== null ? b.value.finalPriceCents / 100 : null
    note.value = ''
  } catch (err) {
    error.value = errorMessage(err, 'Could not save. Please try again.')
  } finally {
    saving.value = false
  }
}

const next = computed<BookingStatus | null>(() => {
  if (!b.value || b.value.status === 'cancelled' || b.value.status === 'completed') return null
  return STATUS_FLOW[STATUS_FLOW.indexOf(b.value.status) + 1] ?? null
})
const nextLabel = computed(() => (next.value && b.value ? `Mark as ${statusText(next.value, b.value.handover).title.toLowerCase()}` : ''))

function savePrice() {
  if (priceKes.value === null || !Number.isFinite(priceKes.value) || priceKes.value < 0) {
    error.value = 'Enter the price in shillings.'
    return
  }
  save({ finalPriceCents: Math.round(priceKes.value * 100), ...(note.value.trim() ? { note: note.value.trim() } : {}) })
}

// A ready-to-send WhatsApp message to the customer about where the booking is.
const waLink = computed(() => {
  if (!b.value) return ''
  const s = statusText(b.value.status, b.value.handover)
  const price = b.value.finalPriceCents !== null ? ` The price is ${formatKes(b.value.finalPriceCents)}.` : ''
  const track = import.meta.client ? new URL(`${base}track/`, window.location.origin).toString() : ''
  const text = `Hello ${b.value.customerName.split(' ')[0]}, this is ELLLATECH about your carpet wash ${b.value.reference}: ${s.title}. ${s.text}${price} Track it at ${track} with your booking number and phone.`
  return `https://wa.me/${b.value.phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
})
const field = 'mt-1 block w-full rounded-xl border border-field bg-white px-3 py-2.5 text-night outline-none focus:border-deep focus:ring-2 focus:ring-soft/40'
</script>

<template>
  <section v-if="user" class="wrap max-w-4xl py-6 sm:py-8">
    <NuxtLink to="/staff/carpets/" class="text-sm font-semibold text-deep">&larr; All carpet bookings</NuxtLink>
    <p v-if="error" role="alert" class="mt-4 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">{{ error }}</p>

    <template v-if="b">
      <div class="mt-3 flex flex-wrap items-center gap-3">
        <h1><span class="code-chip text-2xl">{{ b.reference }}</span></h1>
        <span class="rounded-full bg-mist px-3 py-1 text-sm font-bold text-night">{{ STAFF_STATUS[b.status] }}</span>
      </div>
      <p class="mt-1 text-sm text-ink-soft">Booked {{ formatWhen(b.createdAt) }}<template v-if="b.source"> · from the QR code at {{ b.source }}</template></p>

      <div class="mt-6 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <!-- Customer and job -->
        <div class="space-y-5">
          <div class="rounded-2xl border border-line bg-white p-5">
            <h2 class="text-lg">Customer</h2>
            <p class="mt-2 text-xl font-bold text-night">{{ b.customerName }}</p>
            <p class="text-ink-soft">{{ b.phone }}</p>
            <div class="mt-4 flex flex-wrap gap-2">
              <a :href="`tel:${b.phone}`" class="btn btn-outline !min-h-0 !py-2"><Icon name="phone" :size="18" /> Call</a>
              <a :href="waLink" target="_blank" rel="noopener" class="btn btn-primary !min-h-0 !py-2"><Icon name="whatsapp" :size="18" /> WhatsApp update</a>
            </div>
          </div>

          <div class="rounded-2xl border border-line bg-white p-5">
            <h2 class="text-lg">Job</h2>
            <dl class="mt-3 grid gap-3 sm:grid-cols-2">
              <div><dt class="text-sm text-ink-soft">Preferred day</dt><dd class="font-semibold">{{ formatDate(b.preferredDate) }}, {{ SLOT_TEXT[b.preferredSlot] }}</dd></div>
              <div><dt class="text-sm text-ink-soft">Handover</dt><dd class="font-semibold">{{ b.handover === 'pickup' ? `Collect from ${b.location}` : 'Customer drops off' }}</dd></div>
              <div class="sm:col-span-2">
                <p v-if="b.quoteOnly" class="mb-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">Quote request: no sizes given. Measure the carpets, set the price below, and get the customer's OK before washing.</p>
                <dt class="text-sm text-ink-soft">Carpets ({{ totalSqft(b.items.map(i => ({ lengthDft: Math.round(i.lengthFt * 10), widthDft: Math.round(i.widthFt * 10) }))) }} sq ft as booked)</dt>
                <dd v-for="(c, i) in b.items" :key="i" class="font-semibold">{{ c.lengthFt }} x {{ c.widthFt }} ft<template v-if="c.label"> · {{ c.label }}</template></dd>
              </div>
              <div v-if="b.notes" class="sm:col-span-2"><dt class="text-sm text-ink-soft">Customer's notes</dt><dd class="whitespace-pre-line">{{ b.notes }}</dd></div>
            </dl>
          </div>
        </div>

        <!-- Actions -->
        <div class="space-y-5">
          <div class="rounded-2xl bg-night p-5 text-white">
            <h2 class="!text-white text-lg">Status</h2>
            <button v-if="next" type="button" class="btn mt-3 w-full bg-horizon text-night hover:bg-white" :disabled="saving" @click="save({ status: next!, ...(note.trim() ? { note: note.trim() } : {}) })">{{ nextLabel }}</button>
            <label class="mt-3 block text-sm text-lavender">Or set to
              <select class="mt-1 block w-full rounded-xl bg-white px-3 py-2.5 text-night" :value="b.status" :disabled="saving" @change="save({ status: ($event.target as HTMLSelectElement).value as BookingStatus })">
                <option v-for="(label, s) in STAFF_STATUS" :key="s" :value="s">{{ label }}</option>
              </select>
            </label>
          </div>

          <div class="rounded-2xl border border-line bg-white p-5">
            <h2 class="text-lg">Price</h2>
            <p class="mt-1 text-sm text-ink-soft">Estimate when booked: <strong>{{ b.estimateCents !== null ? formatKes(b.estimateCents) : 'none' }}</strong>. Set the final price after measuring.</p>
            <div class="mt-3 flex gap-2">
              <label class="flex-1 text-sm font-semibold text-ink-soft">Final price (KES)
                <input v-model.number="priceKes" type="number" min="0" step="1" inputmode="numeric" :class="field" />
              </label>
              <button type="button" class="btn btn-primary mt-6 !min-h-0 !py-2.5" :disabled="saving" @click="savePrice">Save</button>
            </div>
          </div>

          <JobPayments
            path="bookings" :id="b.id" :price-cents="b.finalPriceCents ?? b.estimateCents"
            :price-label="b.finalPriceCents !== null ? 'Final price' : 'Estimate (no final price yet)'"
            :paid-cents="b.paidCents" :payments="b.payments" :cancelled="b.status === 'cancelled'"
            @updated="b = $event as Booking"
          />

          <div class="rounded-2xl border border-line bg-white p-5">
            <h2 class="text-lg">Note</h2>
            <p class="mt-1 text-sm text-ink-soft">Only staff see notes. A note is saved with the next status or price change, or on its own.</p>
            <textarea v-model="note" rows="2" maxlength="500" :class="field" />
            <button type="button" class="btn btn-outline mt-3 !min-h-0 !py-2" :disabled="saving || !note.trim()" @click="save({ note: note.trim() })">Add note</button>
          </div>
        </div>
      </div>

      <!-- History -->
      <div class="mt-6 rounded-2xl border border-line bg-white p-5">
        <h2 class="text-lg">History</h2>
        <ol class="mt-3 space-y-3">
          <li v-for="(e, i) in [...b.events].reverse()" :key="i" class="border-l-2 border-line pl-4">
            <p class="font-semibold text-night">
              <template v-if="e.kind === 'created'">Booked online</template>
              <template v-else-if="e.kind === 'status'">Status: {{ STAFF_STATUS[e.status as BookingStatus] }}</template>
              <template v-else-if="e.kind === 'price'">Price set: {{ formatKes(e.priceCents ?? 0) }}</template>
              <template v-else>Note</template>
            </p>
            <p v-if="e.note" class="whitespace-pre-line text-ink-soft">{{ e.note }}</p>
            <p class="text-xs text-ink-soft">{{ formatWhen(e.at) }}<template v-if="e.by"> · {{ e.by }}</template></p>
          </li>
        </ol>
      </div>
    </template>
  </section>
</template>
