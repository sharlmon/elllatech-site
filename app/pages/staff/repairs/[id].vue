<script setup lang="ts">
import type { JobPayment } from '~/components/JobPayments.vue'
// Staff: one repair. Move it along, send the quote, record an answer given by phone, set the final
// price, add notes, and contact the customer.
import { formatKes } from '~~/server/utils/pricing'
import { SLOT_TEXT, formatDate, formatWhen } from '~/data/booking'
import { DEVICE_TEXT, PROBLEM_TEXT, REPAIR_FLOW, STAFF_REPAIR_STATUS, repairStatusText, type QuoteResponse, type RepairStatus } from '~/data/repair'

useSeoMeta({ title: 'Repair | ELLLATECH staff', robots: 'noindex, nofollow' })
const user = await requireStaffPage()
const { api } = useStaff()
const route = useRoute()
const base = useRuntimeConfig().app.baseURL

interface Repair {
  id: number; reference: string; status: RepairStatus; customerName: string; phone: string; deviceType: string; brand: string; model: string; problem: string
  description: string; preferredDate: string; preferredSlot: string; source: string; quoteCents: number | null; quoteText: string; quoteResponse: QuoteResponse
  finalPriceCents: number | null; paidCents: number; payments: JobPayment[]; createdAt: number
  events: { kind: string; status: string | null; priceCents: number | null; at: number; note?: string; by?: string | null }[]
}
const r = ref<Repair | null>(null)
const error = ref('')
const saving = ref(false)
const quoteKes = ref<number | null>(null)
const quoteText = ref('')
const editingQuote = ref(false)
const priceKes = ref<number | null>(null)
const note = ref('')

function fill(data: Repair) {
  r.value = data
  priceKes.value = data.finalPriceCents !== null ? data.finalPriceCents / 100 : data.quoteResponse === 'approved' && data.quoteCents !== null ? data.quoteCents / 100 : null
  quoteKes.value = data.quoteCents !== null ? data.quoteCents / 100 : null
  quoteText.value = data.quoteText
  editingQuote.value = false
}

async function load() {
  try {
    fill(await api<Repair>(`/api/staff/repairs/${encodeURIComponent(String(route.params.id))}`))
  } catch (err) {
    error.value = (err as { statusCode?: number }).statusCode === 404 ? 'Repair not found.' : errorMessage(err)
  }
}
onMounted(() => {
  if (user.value) load()
})

type Change = { status?: RepairStatus; quote?: { cents: number; text: string }; quoteResponse?: 'approved' | 'declined'; finalPriceCents?: number; note?: string }
async function save(change: Change) {
  if (!r.value) return
  saving.value = true
  error.value = ''
  const withNote = note.value.trim() && change.note === undefined ? { ...change, note: note.value.trim() } : change
  try {
    fill(await api<Repair>(`/api/staff/repairs/${r.value.id}`, { method: 'PATCH', body: withNote }))
    note.value = ''
  } catch (err) {
    error.value = errorMessage(err, 'Could not save. Please try again.')
  } finally {
    saving.value = false
  }
}

// The usual next step. A quote has to be answered before the repair goes on.
const next = computed<RepairStatus | null>(() => {
  if (!r.value) return null
  const { status, quoteResponse } = r.value
  if (status === 'quoted') return quoteResponse === 'approved' ? 'repairing' : quoteResponse === 'declined' ? 'ready' : null
  if (status === 'diagnosing' || status === 'collected' || status === 'cancelled') return null
  return REPAIR_FLOW[REPAIR_FLOW.indexOf(status) + 1] ?? null
})

function sendQuote() {
  if (quoteKes.value === null || !Number.isFinite(quoteKes.value) || quoteKes.value < 0) {
    error.value = 'Enter the quote in shillings.'
    return
  }
  if (quoteText.value.trim().length < 3) {
    error.value = 'Say what the repair is, in words the customer understands.'
    return
  }
  save({ quote: { cents: Math.round(quoteKes.value * 100), text: quoteText.value.trim() } })
}

function savePrice() {
  if (priceKes.value === null || !Number.isFinite(priceKes.value) || priceKes.value < 0) {
    error.value = 'Enter the price in shillings.'
    return
  }
  save({ finalPriceCents: Math.round(priceKes.value * 100) })
}

const waLink = computed(() => {
  if (!r.value) return ''
  const s = repairStatusText(r.value.status, r.value.quoteResponse)
  const quote = r.value.status === 'quoted' && r.value.quoteCents !== null && !r.value.quoteResponse ? ` Our quote is ${formatKes(r.value.quoteCents)}: ${r.value.quoteText}. Please approve or decline it on your tracking page.` : ''
  const track = import.meta.client ? new URL(`${base}track/`, window.location.origin).toString() : ''
  const text = `Hello ${r.value.customerName.split(' ')[0]}, this is ELLLATECH about your repair ${r.value.reference}: ${s.title}.${quote || ` ${s.text}`} Track it at ${track} with your repair number and phone.`
  return `https://wa.me/${r.value.phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
})

const eventTitle = (e: Repair['events'][number]) =>
  ({
    created: 'Booked online',
    status: `Status: ${STAFF_REPAIR_STATUS[e.status as RepairStatus] ?? e.status}`,
    quote: `Quote sent: ${formatKes(e.priceCents ?? 0)}`,
    approved: `Quote approved${e.by ? ' (recorded by staff)' : ' by the customer'}`,
    declined: `Quote declined${e.by ? ' (recorded by staff)' : ' by the customer'}`,
    price: `Final price: ${formatKes(e.priceCents ?? 0)}`,
    note: 'Note'
  })[e.kind] ?? e.kind
const field = 'mt-1 block w-full rounded-xl border border-field bg-white px-3 py-2.5 text-night outline-none focus:border-deep focus:ring-2 focus:ring-soft/40'
</script>

<template>
  <section v-if="user" class="wrap max-w-4xl py-6 sm:py-8">
    <NuxtLink to="/staff/repairs/" class="text-sm font-semibold text-deep">&larr; All repairs</NuxtLink>
    <p v-if="error" role="alert" class="mt-4 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">{{ error }}</p>

    <template v-if="r">
      <div class="mt-3 flex flex-wrap items-center gap-3">
        <h1><span class="code-chip text-2xl">{{ r.reference }}</span></h1>
        <span class="rounded-full bg-mist px-3 py-1 text-sm font-bold text-night">{{ STAFF_REPAIR_STATUS[r.status] }}</span>
      </div>
      <p class="mt-1 text-sm text-ink-soft">Booked {{ formatWhen(r.createdAt) }}<template v-if="r.source"> · from the QR code at {{ r.source }}</template></p>

      <div class="mt-6 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div class="space-y-5">
          <div class="rounded-2xl border border-line bg-white p-5">
            <h2 class="text-lg">Customer</h2>
            <p class="mt-2 text-xl font-bold text-night">{{ r.customerName }}</p>
            <p class="text-ink-soft">{{ r.phone }}</p>
            <div class="mt-4 flex flex-wrap gap-2">
              <a :href="`tel:${r.phone}`" class="btn btn-outline !min-h-0 !py-2"><Icon name="phone" :size="18" /> Call</a>
              <a :href="waLink" target="_blank" rel="noopener" class="btn btn-primary !min-h-0 !py-2"><Icon name="whatsapp" :size="18" /> WhatsApp update</a>
            </div>
          </div>

          <div class="rounded-2xl border border-line bg-white p-5">
            <h2 class="text-lg">Device</h2>
            <dl class="mt-3 grid gap-3 sm:grid-cols-2">
              <div><dt class="text-sm text-ink-soft">Device</dt><dd class="font-semibold">{{ [DEVICE_TEXT[r.deviceType], [r.brand, r.model].filter(Boolean).join(" ")].filter(Boolean).join(", ") }}</dd></div>
              <div><dt class="text-sm text-ink-soft">Problem</dt><dd class="font-semibold">{{ PROBLEM_TEXT[r.problem] }}</dd></div>
              <div class="sm:col-span-2"><dt class="text-sm text-ink-soft">Bringing it in</dt><dd class="font-semibold">{{ formatDate(r.preferredDate) }}, {{ SLOT_TEXT[r.preferredSlot] }}</dd></div>
              <div v-if="r.description" class="sm:col-span-2"><dt class="text-sm text-ink-soft">Customer's words</dt><dd class="whitespace-pre-line">{{ r.description }}</dd></div>
            </dl>
          </div>

          <!-- Quote -->
          <div class="rounded-2xl border border-line bg-white p-5">
            <h2 class="text-lg">Quote</h2>
            <template v-if="r.quoteCents !== null && !editingQuote">
              <p class="mt-2 text-2xl font-semibold text-night">{{ formatKes(r.quoteCents) }}</p>
              <p class="whitespace-pre-line text-night">{{ r.quoteText }}</p>
              <p class="mt-2">
                <span v-if="r.quoteResponse === 'approved'" class="rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-900">Approved</span>
                <span v-else-if="r.quoteResponse === 'declined'" class="rounded-full bg-red-50 px-3 py-1 text-sm font-bold text-red-800">Declined</span>
                <span v-else class="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-900">Waiting for the customer</span>
              </p>
              <div v-if="!r.quoteResponse" class="mt-4 rounded-xl bg-mist p-3">
                <p class="text-sm text-ink-soft">Customer answered by phone or in the shop?</p>
                <div class="mt-2 flex flex-wrap gap-2">
                  <button type="button" class="btn btn-primary !min-h-0 !py-2" :disabled="saving" @click="save({ quoteResponse: 'approved' })">They approved</button>
                  <button type="button" class="btn btn-outline !min-h-0 !py-2" :disabled="saving" @click="save({ quoteResponse: 'declined' })">They declined</button>
                </div>
              </div>
              <button v-if="r.status !== 'collected' && r.status !== 'cancelled'" type="button" class="mt-3 text-sm font-semibold text-deep underline" @click="editingQuote = true">Change the quote</button>
            </template>
            <form v-else class="mt-2 space-y-3" @submit.prevent="sendQuote">
              <p class="text-sm text-ink-soft">After checking the device. The customer sees this on their tracking page and approves or declines it. A changed quote asks them again.</p>
              <label class="block text-sm font-semibold text-ink-soft">Amount (KES)
                <input v-model.number="quoteKes" type="number" min="0" step="1" inputmode="numeric" :class="field" />
              </label>
              <label class="block text-sm font-semibold text-ink-soft">What we will do (the customer reads this)
                <textarea v-model="quoteText" rows="2" maxlength="300" placeholder="New original battery, fitted the same day" :class="field" />
              </label>
              <div class="flex gap-2">
                <button type="submit" class="btn btn-primary !min-h-0 !py-2.5" :disabled="saving">Send quote</button>
                <button v-if="editingQuote" type="button" class="btn btn-outline !min-h-0 !py-2.5" @click="fill(r)">Keep the old quote</button>
              </div>
            </form>
          </div>
        </div>

        <div class="space-y-5">
          <div class="rounded-2xl bg-night p-5 text-white">
            <h2 class="!text-white text-lg">Status</h2>
            <button v-if="next" type="button" class="btn mt-3 w-full bg-horizon text-night hover:bg-white" :disabled="saving" @click="save({ status: next! })">Mark as {{ STAFF_REPAIR_STATUS[next].toLowerCase() }}</button>
            <p v-else-if="r.status === 'diagnosing'" class="mt-3 text-sm text-lavender">Send the quote when you know what is wrong.</p>
            <p v-else-if="r.status === 'quoted' && !r.quoteResponse" class="mt-3 text-sm text-lavender">Waiting for the customer to answer the quote.</p>
            <label class="mt-3 block text-sm text-lavender">Or set to
              <select class="mt-1 block w-full rounded-xl bg-white px-3 py-2.5 text-night" :value="r.status" :disabled="saving" @change="save({ status: ($event.target as HTMLSelectElement).value as RepairStatus })">
                <option v-for="(label, s) in STAFF_REPAIR_STATUS" :key="s" :value="s">{{ label }}</option>
              </select>
            </label>
          </div>

          <div class="rounded-2xl border border-line bg-white p-5">
            <h2 class="text-lg">Final price</h2>
            <p class="mt-1 text-sm text-ink-soft">What the customer pays on collection.</p>
            <div class="mt-3 flex gap-2">
              <label class="flex-1 text-sm font-semibold text-ink-soft">Price (KES)
                <input v-model.number="priceKes" type="number" min="0" step="1" inputmode="numeric" :class="field" />
              </label>
              <button type="button" class="btn btn-primary mt-6 !min-h-0 !py-2.5" :disabled="saving" @click="savePrice">Save</button>
            </div>
          </div>

          <JobPayments
            path="repairs" :id="r.id"
            :price-cents="r.finalPriceCents ?? (r.quoteResponse === 'approved' ? r.quoteCents : null)"
            :price-label="r.finalPriceCents !== null ? 'Final price' : r.quoteResponse === 'approved' ? 'Approved quote (no final price yet)' : 'Price'"
            :paid-cents="r.paidCents" :payments="r.payments" :cancelled="r.status === 'cancelled'"
            @updated="fill($event as Repair)"
          />

          <div class="rounded-2xl border border-line bg-white p-5">
            <h2 class="text-lg">Note</h2>
            <p class="mt-1 text-sm text-ink-soft">Only staff see notes. A note is saved with your next change, or on its own.</p>
            <textarea v-model="note" rows="2" maxlength="500" :class="field" />
            <button type="button" class="btn btn-outline mt-3 !min-h-0 !py-2" :disabled="saving || !note.trim()" @click="save({ note: note.trim() })">Add note</button>
          </div>
        </div>
      </div>

      <div class="mt-6 rounded-2xl border border-line bg-white p-5">
        <h2 class="text-lg">History</h2>
        <ol class="mt-3 space-y-3">
          <li v-for="(e, i) in [...r.events].reverse()" :key="i" class="border-l-2 border-line pl-4">
            <p class="font-semibold text-night">{{ eventTitle(e) }}</p>
            <p v-if="e.note" class="whitespace-pre-line text-ink-soft">{{ e.note }}</p>
            <p class="text-xs text-ink-soft">{{ formatWhen(e.at) }}<template v-if="e.by"> · {{ e.by }}</template></p>
          </li>
        </ol>
      </div>
    </template>
  </section>
</template>
