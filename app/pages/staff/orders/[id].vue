<script setup lang="ts">
// Staff: one shop order. Take money at the counter, check M-Pesa again, clear money that needed a
// person, refund (admins), and move the order to ready, collected or cancelled.
import { formatKes } from '~~/server/utils/pricing'
import { formatWhen } from '~/data/booking'
import { STAFF_ORDER_STATUS, type OrderStatus } from '~/data/shop'

useSeoMeta({ title: 'Order | ELLLATECH staff', robots: 'noindex, nofollow' })
const user = await requireStaffPage()
const { api } = useStaff()
const route = useRoute()

interface Order {
  id: number; reference: string; status: OrderStatus; paymentMethod: 'mpesa' | 'shop'; customerName: string; phone: string
  totalCents: number; paidCents: number; needsReview: boolean; source: string; expiresAt: number | null; createdAt: number
  items: { productId: number; name: string; unitPriceCents: number; quantity: number }[]
  events: { kind: string; status: string | null; amountCents: number | null; note: string; by: string | null; at: number }[]
  payments: { method: string; amountCents: number; receipt: string | null; by: string | null; at: number }[]
  prompts: { state: string; amountCents: number; resultCode: string; resultDesc: string; receipt: string | null; at: number }[]
}
const o = ref<Order | null>(null)
const error = ref('')
const notice = ref('')
const saving = ref(false)

const payMethod = ref<'cash' | 'mpesa_counter'>('cash')
const payKes = ref<number | null>(null)
const payReceipt = ref('')
const refundKes = ref<number | null>(null)
const refundReceipt = ref('')
const reviewNote = ref('')
const note = ref('')
const confirmCancel = ref(false)

const owed = computed(() => (o.value ? o.value.totalCents - o.value.paidCents : 0))
const closed = computed(() => o.value?.status === 'collected' || o.value?.status === 'cancelled')
const openPrompt = computed(() => o.value?.prompts.some(p => p.state === 'pending' || p.state === 'unconfirmed'))
const reviewReasons = computed(() => {
  if (!o.value) return []
  const lastCleared = o.value.events.map(e => e.kind).lastIndexOf('reviewed')
  return o.value.events.slice(lastCleared + 1).filter(e => e.kind === 'review').map(e => e.note)
})

function fill(data: Order) {
  o.value = data
  payKes.value = data.totalCents - data.paidCents > 0 ? (data.totalCents - data.paidCents) / 100 : null
  payReceipt.value = ''
  refundKes.value = null
  refundReceipt.value = ''
  reviewNote.value = ''
  confirmCancel.value = false
}

async function load() {
  try {
    fill(await api<Order>(`/api/staff/orders/${encodeURIComponent(String(route.params.id))}`))
  } catch (err) {
    error.value = (err as { statusCode?: number }).statusCode === 404 ? 'Order not found.' : errorMessage(err)
  }
}
onMounted(() => {
  if (user.value) load()
})

async function save(change: Record<string, unknown>, done = '') {
  if (!o.value) return
  saving.value = true
  error.value = ''
  notice.value = ''
  const withNote = note.value.trim() && change.note === undefined ? { ...change, note: note.value.trim() } : change
  try {
    fill(await api<Order>(`/api/staff/orders/${o.value.id}`, { method: 'PATCH', body: withNote }))
    note.value = ''
    notice.value = done
  } catch (err) {
    error.value = errorMessage(err, 'Could not save. Please try again.')
  } finally {
    saving.value = false
  }
}

const shillings = (kes: number | null) => (kes && kes > 0 && Number.isInteger(kes) ? kes * 100 : null)
function takePayment() {
  const cents = shillings(payKes.value)
  if (!cents) return (error.value = 'Enter the amount in whole shillings.')
  if (payMethod.value === 'mpesa_counter' && !/^[A-Za-z0-9]{8,12}$/.test(payReceipt.value.trim())) return (error.value = 'Enter the M-Pesa receipt code from the message, such as SKA1B2C3D4.')
  save({ payment: payMethod.value === 'cash' ? { method: 'cash', cents } : { method: 'mpesa_counter', cents, receipt: payReceipt.value.trim() } }, 'Payment recorded.')
}
function refund() {
  const cents = shillings(refundKes.value)
  if (!cents) return (error.value = 'Enter the refund in whole shillings.')
  save({ refund: { cents, ...(refundReceipt.value.trim() ? { receipt: refundReceipt.value.trim() } : {}) } }, 'Refund recorded.')
}

async function checkMpesa() {
  if (!o.value) return
  saving.value = true
  error.value = ''
  notice.value = ''
  try {
    const res = await api<{ outcome: string; order: Order }>(`/api/staff/orders/${o.value.id}/check`, { method: 'POST' })
    fill(res.order)
    notice.value = { confirmed: 'M-Pesa confirmed the payment.', failed: 'M-Pesa says this prompt was not paid.', pending: 'Still waiting for the customer.', unconfirmed: 'M-Pesa did not answer. Try again in a moment.', not_configured: 'M-Pesa is not set up on this server.' }[res.outcome] ?? 'Checked.'
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    saving.value = false
  }
}

const METHOD_TEXT: Record<string, string> = { mpesa_prompt: 'M-Pesa prompt', mpesa_counter: 'M-Pesa at counter', cash: 'Cash', refund: 'Refund' }
const EVENT_TEXT: Record<string, string> = { created: 'Order placed', payment: 'Payment', review: 'Needs a person', reviewed: 'Checked', note: 'Note' }
const field = 'mt-1 block w-full rounded-xl border border-field bg-white px-3 py-2.5 text-night'
</script>

<template>
  <section v-if="user" class="wrap max-w-3xl py-6 sm:py-8">
    <NuxtLink to="/staff/orders/" class="text-sm font-semibold text-deep">← All orders</NuxtLink>
    <p v-if="error" role="alert" class="mt-4 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">{{ error }}</p>
    <p v-if="notice" role="status" class="mt-4 rounded-xl bg-green-50 px-4 py-3 font-semibold text-green-900">{{ notice }}</p>

    <template v-if="o">
      <div class="mt-3 flex flex-wrap items-center gap-3">
        <h1><span class="code-chip text-2xl">{{ o.reference }}</span></h1>
        <span class="rounded-full bg-mist px-3 py-1 text-sm font-bold text-night">{{ STAFF_ORDER_STATUS[o.status] }}</span>
      </div>

      <!-- Money that needs a person -->
      <div v-if="o.needsReview" class="mt-5 rounded-3xl bg-amber-100 p-5 text-amber-950">
        <p class="flex items-center gap-2 text-lg font-bold"><Icon name="shield" :size="22" /> Money to check</p>
        <ul class="mt-2 list-disc space-y-1 pl-5">
          <li v-for="(r, i) in reviewReasons" :key="i">{{ r }}</li>
        </ul>
        <label class="mt-3 block text-sm font-semibold">What did you find or do?
          <input v-model="reviewNote" type="text" maxlength="300" placeholder="Checked the M-Pesa statement: received, receipt SKA..." :class="field" />
        </label>
        <button type="button" class="btn btn-primary mt-3" :disabled="saving || reviewNote.trim().length < 3" @click="save({ reviewed: reviewNote.trim() }, 'Marked as checked.')">Mark as checked</button>
      </div>

      <!-- Customer and items -->
      <div class="mt-5 grid gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-line sm:grid-cols-2 sm:p-6">
        <div>
          <p class="text-sm text-ink-soft">Customer</p>
          <p class="font-semibold text-night">{{ o.customerName }}</p>
          <a :href="`tel:${o.phone}`" class="font-semibold text-deep underline">{{ o.phone }}</a>
        </div>
        <div>
          <p class="text-sm text-ink-soft">Paying</p>
          <p class="font-semibold text-night">{{ o.paymentMethod === 'mpesa' ? 'M-Pesa prompt' : 'At the shop' }}</p>
          <p class="text-sm text-ink-soft">Placed {{ formatWhen(o.createdAt) }}<template v-if="o.expiresAt"> · held until {{ formatWhen(o.expiresAt) }}</template></p>
        </div>
        <div class="sm:col-span-2">
          <ul class="space-y-1.5">
            <li v-for="i in o.items" :key="i.productId" class="flex justify-between gap-3 text-night"><span>{{ i.quantity }} × {{ i.name }}</span><span class="font-semibold">{{ formatKes(i.unitPriceCents * i.quantity) }}</span></li>
          </ul>
          <div class="mt-3 space-y-1 border-t border-line pt-3">
            <p class="flex justify-between text-lg font-extrabold text-night"><span>Total</span><span>{{ formatKes(o.totalCents) }}</span></p>
            <p class="flex justify-between text-ink-soft"><span>Paid</span><span>{{ formatKes(o.paidCents) }}</span></p>
            <p v-if="owed !== 0" class="flex justify-between font-bold" :class="owed > 0 ? 'text-night' : 'text-amber-900'"><span>{{ owed > 0 ? 'Still to pay' : 'Paid too much' }}</span><span>{{ formatKes(Math.abs(owed)) }}</span></p>
          </div>
        </div>
      </div>

      <!-- M-Pesa prompts -->
      <div v-if="o.prompts.length" class="mt-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-line sm:p-6">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-xl">M-Pesa prompts</h2>
          <button v-if="openPrompt" type="button" class="btn btn-outline !min-h-10 !py-1.5 text-sm" :disabled="saving" @click="checkMpesa">Check M-Pesa again</button>
        </div>
        <ul class="mt-3 space-y-2 text-sm">
          <li v-for="(p, i) in o.prompts" :key="i" class="flex flex-wrap justify-between gap-2 rounded-xl bg-grouped px-3 py-2">
            <span><strong class="text-night">{{ formatKes(p.amountCents) }}</strong> · {{ { pending: 'Waiting', confirmed: 'Confirmed by M-Pesa', failed: 'Not paid', unconfirmed: 'Could not confirm' }[p.state] ?? p.state }}<template v-if="p.resultDesc"> · {{ p.resultDesc }}</template></span>
            <span class="text-ink-soft"><template v-if="p.receipt">{{ p.receipt }} · </template>{{ formatWhen(p.at) }}</span>
          </li>
        </ul>
      </div>

      <!-- Counter actions -->
      <div v-if="!closed" class="mt-5 space-y-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-line sm:p-6">
        <div v-if="owed > 0">
          <h2 class="text-xl">Take payment at the counter</h2>
          <div class="mt-3 grid gap-3 sm:grid-cols-3">
            <label class="text-sm font-semibold text-ink-soft">How
              <select v-model="payMethod" :class="field"><option value="cash">Cash</option><option value="mpesa_counter">M-Pesa to our till</option></select>
            </label>
            <label class="text-sm font-semibold text-ink-soft">Amount (KES)
              <input v-model.number="payKes" type="number" min="1" step="1" inputmode="numeric" :class="field" />
            </label>
            <label v-if="payMethod === 'mpesa_counter'" class="text-sm font-semibold text-ink-soft">M-Pesa receipt
              <input v-model="payReceipt" type="text" maxlength="12" autocapitalize="characters" placeholder="SKA1B2C3D4" :class="field" />
            </label>
          </div>
          <p v-if="payMethod === 'mpesa_counter'" class="mt-2 text-sm text-ink-soft">Check the money is in the till's own statement before recording it. A message on the customer's phone is not proof.</p>
          <button type="button" class="btn btn-primary mt-3" :disabled="saving" @click="takePayment">Record payment</button>
        </div>

        <div class="flex flex-wrap gap-3 border-t border-line pt-5 first:border-0 first:pt-0">
          <button v-if="o.status !== 'ready'" type="button" class="btn btn-outline" :disabled="saving" @click="save({ status: 'ready' }, 'Marked ready.')">Mark ready to collect</button>
          <button type="button" class="btn btn-primary" :disabled="saving || owed > 0" :title="owed > 0 ? 'Take the full payment first' : ''" @click="save({ status: 'collected' }, 'Marked collected.')">Mark collected</button>
          <template v-if="o.paidCents === 0">
            <button v-if="!confirmCancel" type="button" class="btn border border-red-300 text-red-800 hover:bg-red-50" :disabled="saving" @click="confirmCancel = true">Cancel order</button>
            <span v-else class="flex flex-wrap items-center gap-2 rounded-2xl bg-red-50 p-2">
              <span class="px-2 font-semibold text-red-900">Cancel and put the items back on sale?</span>
              <button type="button" class="btn bg-red-700 !min-h-10 !py-1.5 text-white" :disabled="saving" @click="save({ status: 'cancelled' }, 'Order cancelled.')">Yes, cancel</button>
              <button type="button" class="btn btn-outline !min-h-10 !py-1.5" @click="confirmCancel = false">Go back</button>
            </span>
          </template>
        </div>
      </div>

      <!-- Refund: admins only -->
      <div v-if="user.role === 'admin' && o.paidCents > 0" class="mt-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-line sm:p-6">
        <h2 class="text-xl">Record a refund</h2>
        <p class="mt-1 text-sm text-ink-soft">Send the money back first (M-Pesa reversal or cash), then record it here. An order with money in it cannot be cancelled until it is refunded.</p>
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
          <label class="text-sm font-semibold text-ink-soft">Amount refunded (KES)
            <input v-model.number="refundKes" type="number" min="1" step="1" inputmode="numeric" :class="field" />
          </label>
          <label class="text-sm font-semibold text-ink-soft">M-Pesa receipt of the refund <span class="font-normal">(if any)</span>
            <input v-model="refundReceipt" type="text" maxlength="12" autocapitalize="characters" :class="field" />
          </label>
        </div>
        <button type="button" class="btn btn-outline mt-3" :disabled="saving" @click="refund">Record refund</button>
      </div>

      <!-- Note -->
      <div class="mt-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-line sm:p-6">
        <label class="block text-sm font-semibold text-ink-soft">Note for the team <span class="font-normal">(customers never see it)</span>
          <textarea v-model="note" rows="2" maxlength="500" :class="field" />
        </label>
        <button type="button" class="btn btn-outline mt-3" :disabled="saving || !note.trim()" @click="save({ note: note.trim() }, 'Note saved.')">Save note</button>
      </div>

      <!-- History -->
      <div class="mt-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-line sm:p-6">
        <h2 class="text-xl">History</h2>
        <ol class="mt-3 space-y-2 text-sm">
          <li v-for="(e, i) in o.events" :key="i" class="flex flex-wrap justify-between gap-2 border-b border-line pb-2 last:border-0">
            <span class="text-night">
              <strong>{{ e.kind === 'status' && e.status ? STAFF_ORDER_STATUS[e.status as OrderStatus] : EVENT_TEXT[e.kind] ?? e.kind }}</strong>
              <template v-if="e.amountCents !== null"> · {{ formatKes(e.amountCents) }}</template>
              <template v-if="e.note"> · {{ e.note }}</template>
            </span>
            <span class="text-ink-soft">{{ e.by ?? (e.kind === 'created' ? 'customer' : 'system') }} · {{ formatWhen(e.at) }}</span>
          </li>
        </ol>
        <h3 v-if="o.payments.length" class="mt-5 font-bold text-night">Payments</h3>
        <ul class="mt-2 space-y-1 text-sm">
          <li v-for="(p, i) in o.payments" :key="i" class="flex flex-wrap justify-between gap-2"><span>{{ METHOD_TEXT[p.method] ?? p.method }} · <strong>{{ formatKes(p.amountCents) }}</strong><template v-if="p.receipt"> · {{ p.receipt }}</template></span><span class="text-ink-soft">{{ p.by ?? 'M-Pesa' }} · {{ formatWhen(p.at) }}</span></li>
        </ul>
      </div>
    </template>
  </section>
</template>
