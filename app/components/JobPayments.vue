<script setup lang="ts" generic="T">
// Staff: money for a carpet wash or a repair, taken at the counter. Shows what is owed, records cash
// or M-Pesa to the till (with its receipt code), and lets admins record a refund.
import { formatKes } from '~~/server/utils/pricing'
import { formatWhen } from '~/data/booking'

export interface JobPayment { method: string; amountCents: number; receipt: string | null; by: string; at: number }

const props = defineProps<{
  path: 'bookings' | 'repairs'
  id: number
  /** What the customer owes: the final price, or failing that the approved quote or estimate. */
  priceCents: number | null
  priceLabel: string
  paidCents: number
  payments: JobPayment[]
  cancelled: boolean
}>()
const emit = defineEmits<{ updated: [job: T] }>()
const { api, user } = useStaff()

const owed = computed(() => (props.priceCents ?? 0) - props.paidCents)
const method = ref<'cash' | 'mpesa_counter'>('cash')
const kes = ref<number | null>(null)
const receipt = ref('')
const refundKes = ref<number | null>(null)
const refundReceipt = ref('')
const saving = ref(false)
const error = ref('')
const notice = ref('')

// Suggest what is still owed, in whole shillings (M-Pesa and cash are whole shillings).
watch(owed, v => { kes.value = v > 0 ? Math.ceil(v / 100) : null }, { immediate: true })

async function send(body: Record<string, unknown>, done: string) {
  saving.value = true
  error.value = ''
  notice.value = ''
  try {
    emit('updated', await api<T>(`/api/staff/${props.path}/${props.id}/payments`, { method: 'POST', body }))
    notice.value = done
    receipt.value = ''
    refundKes.value = null
    refundReceipt.value = ''
  } catch (err) {
    error.value = errorMessage(err, 'Could not save. Please try again.')
  } finally {
    saving.value = false
  }
}
const whole = (v: number | null) => (v && v > 0 && Number.isInteger(v) ? v * 100 : null)

function takePayment() {
  const cents = whole(kes.value)
  if (!cents) return (error.value = 'Enter the amount in whole shillings.')
  if (method.value === 'mpesa_counter' && !/^[A-Za-z0-9]{8,12}$/.test(receipt.value.trim())) return (error.value = 'Enter the M-Pesa receipt code from the message, such as SKA1B2C3D4.')
  send(method.value === 'cash' ? { method: 'cash', cents } : { method: 'mpesa_counter', cents, receipt: receipt.value.trim() }, 'Payment recorded.')
}
function refund() {
  const cents = whole(refundKes.value)
  if (!cents) return (error.value = 'Enter the refund in whole shillings.')
  send({ method: 'refund', cents, ...(refundReceipt.value.trim() ? { receipt: refundReceipt.value.trim() } : {}) }, 'Refund recorded.')
}

const METHOD_TEXT: Record<string, string> = { cash: 'Cash', mpesa_counter: 'M-Pesa to till', refund: 'Refund' }
const field = 'mt-1 block w-full rounded-xl border border-field bg-white px-3 py-2.5 text-night'
</script>

<template>
  <div class="rounded-2xl border border-line bg-white p-5">
    <h2 class="text-lg">Payment</h2>
    <dl class="mt-2 space-y-1">
      <div class="flex justify-between"><dt class="text-ink-soft">{{ priceLabel }}</dt><dd class="font-bold text-night">{{ priceCents !== null ? formatKes(priceCents) : 'Not set yet' }}</dd></div>
      <div class="flex justify-between"><dt class="text-ink-soft">Paid</dt><dd class="font-bold text-night">{{ formatKes(paidCents) }}</dd></div>
      <div v-if="priceCents !== null && owed !== 0" class="flex justify-between border-t border-line pt-1" :class="owed > 0 ? 'text-night' : 'text-amber-900'">
        <dt class="font-semibold">{{ owed > 0 ? 'Still to pay' : 'Paid more than the price' }}</dt><dd class="font-extrabold">{{ formatKes(Math.abs(owed)) }}</dd>
      </div>
      <p v-else-if="priceCents !== null && paidCents > 0" class="flex items-center gap-1.5 border-t border-line pt-1 font-bold text-green-800"><Icon name="check" :size="18" /> Fully paid</p>
    </dl>

    <p v-if="error" role="alert" class="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">{{ error }}</p>
    <p v-if="notice" role="status" class="mt-3 rounded-xl bg-green-50 px-3 py-2 text-sm font-semibold text-green-900">{{ notice }}</p>

    <div v-if="!cancelled" class="mt-4 border-t border-line pt-4">
      <h3 class="font-bold text-night">Take payment</h3>
      <div class="mt-2 grid gap-3 sm:grid-cols-2">
        <label class="text-sm font-semibold text-ink-soft">How
          <select v-model="method" :class="field"><option value="cash">Cash</option><option value="mpesa_counter">M-Pesa to our till</option></select>
        </label>
        <label class="text-sm font-semibold text-ink-soft">Amount (KES)
          <input v-model.number="kes" type="number" min="1" step="1" inputmode="numeric" :class="field" />
        </label>
        <label v-if="method === 'mpesa_counter'" class="text-sm font-semibold text-ink-soft sm:col-span-2">M-Pesa receipt code
          <input v-model="receipt" type="text" maxlength="12" autocapitalize="characters" placeholder="SKA1B2C3D4" :class="field" />
        </label>
      </div>
      <p v-if="method === 'mpesa_counter'" class="mt-2 text-sm text-ink-soft">Check the money is in the till's own statement first. A message on the customer's phone is not proof.</p>
      <button type="button" class="btn btn-primary mt-3 !min-h-0 !py-2.5" :disabled="saving" @click="takePayment">Record payment</button>
    </div>

    <div v-if="user?.role === 'admin' && paidCents > 0" class="mt-4 border-t border-line pt-4">
      <h3 class="font-bold text-night">Record a refund</h3>
      <p class="text-sm text-ink-soft">Give the money back first, then record it. A job holding money cannot be cancelled until it is refunded.</p>
      <div class="mt-2 grid gap-3 sm:grid-cols-2">
        <label class="text-sm font-semibold text-ink-soft">Refunded (KES)
          <input v-model.number="refundKes" type="number" min="1" step="1" inputmode="numeric" :class="field" />
        </label>
        <label class="text-sm font-semibold text-ink-soft">M-Pesa receipt <span class="font-normal">(if any)</span>
          <input v-model="refundReceipt" type="text" maxlength="12" autocapitalize="characters" :class="field" />
        </label>
      </div>
      <button type="button" class="btn btn-outline mt-3 !min-h-0 !py-2.5" :disabled="saving" @click="refund">Record refund</button>
    </div>

    <ul v-if="payments.length" class="mt-4 space-y-1 border-t border-line pt-3 text-sm">
      <li v-for="(p, i) in payments" :key="i" class="flex flex-wrap justify-between gap-2">
        <span>{{ METHOD_TEXT[p.method] ?? p.method }} · <strong :class="p.amountCents < 0 ? 'text-amber-900' : 'text-night'">{{ formatKes(p.amountCents) }}</strong><template v-if="p.receipt"> · {{ p.receipt }}</template></span>
        <span class="text-ink-soft">{{ p.by }} · {{ formatWhen(p.at) }}</span>
      </li>
    </ul>
  </div>
</template>
