<script setup lang="ts">
// A shop order on the customer's tracking page: paying by M-Pesa prompt, then collecting.
import { formatKes } from '~~/server/utils/pricing'
import { formatWhen } from '~/data/booking'
import { orderStatusText, type OrderStatus } from '~/data/shop'

export interface TrackedOrder {
  kind: 'order'; reference: string; status: OrderStatus; paymentMethod: 'mpesa' | 'shop'; firstName: string
  items: { productId: number; name: string; unitPriceCents: number; quantity: number }[]
  totalCents: number; paidCents: number; phoneEnding: string; expiresAt: number | null
  prompt: { state: 'pending' | 'confirmed' | 'failed' | 'unconfirmed'; cancelled: boolean; at: number } | null
  events: { kind: string; status: string | null; amountCents: number | null; at: number }[]
}

const props = defineProps<{ order: TrackedOrder; token: string }>()
const emit = defineEmits<{ updated: [order: TrackedOrder] }>()
const contact = useContact()

const text = computed(() => orderStatusText(props.order.status, props.order.paymentMethod))
const owed = computed(() => props.order.totalCents - props.order.paidCents)
const paying = computed(() => props.order.status === 'awaiting_payment')
const promptOpen = computed(() => paying.value && props.order.prompt?.state === 'pending')

const busy = ref(false)
const message = ref('')
async function post(path: 'pay' | 'check') {
  busy.value = true
  message.value = ''
  try {
    const next = await $fetch<TrackedOrder>(`/api/track/${encodeURIComponent(props.token)}/${path}`, { method: 'POST' })
    emit('updated', next)
    if (path === 'check' && next.status === 'awaiting_payment') message.value = next.prompt?.state === 'pending' ? 'M-Pesa has not confirmed it yet. If you entered your PIN, wait a moment and check again.' : 'No payment yet. Send the prompt again to pay.'
  } catch (err: unknown) {
    message.value = (err as { data?: { data?: { message?: string } } }).data?.data?.message ?? 'That did not work. Please try again.'
  } finally {
    busy.value = false
  }
}

// While a prompt is open, look every 5 seconds for up to 2 minutes, so "paid" shows up by itself.
let timer: ReturnType<typeof setInterval> | undefined
function watchPrompt() {
  clearInterval(timer)
  if (!promptOpen.value) return
  const until = Date.now() + 120_000
  timer = setInterval(async () => {
    if (!promptOpen.value || Date.now() > until) return clearInterval(timer)
    try {
      emit('updated', await $fetch<TrackedOrder>(`/api/track/${encodeURIComponent(props.token)}`))
    } catch {
      clearInterval(timer)
    }
  }, 5000)
}
onMounted(watchPrompt)
watch(() => props.order.prompt?.at, watchPrompt)
onBeforeUnmount(() => clearInterval(timer))

const holdUntil = computed(() => (props.order.expiresAt ? formatWhen(props.order.expiresAt) : ''))
</script>

<template>
  <div>
    <p class="eyebrow flex flex-wrap items-center gap-2">Order <span class="code-chip text-sm">{{ order.reference }}</span></p>
    <h1 class="mt-2 text-3xl sm:text-4xl">Hello {{ order.firstName }}, {{ text.title.toLowerCase() }}.</h1>
    <p class="mt-2 text-lg text-ink-soft">{{ text.text }}</p>

    <!-- Paying by M-Pesa -->
    <div v-if="paying" class="mt-6 rounded-3xl bg-night p-5 text-white shadow-sm sm:p-7">
      <p class="text-sm text-lavender">To pay</p>
      <p class="text-4xl font-extrabold">{{ formatKes(owed) }}</p>
      <template v-if="promptOpen">
        <p class="mt-3 font-semibold">Check your phone ending {{ order.phoneEnding }}. An M-Pesa prompt is waiting: enter your PIN to pay.</p>
        <p class="mt-1 text-sm text-lavender" aria-live="polite">This page updates by itself when the payment comes through.</p>
      </template>
      <p v-else-if="order.prompt?.state === 'unconfirmed'" class="mt-3 font-semibold">We are checking your payment with M-Pesa. If money left your account, it is safe: we will confirm it.</p>
      <p v-else-if="order.prompt?.state === 'failed'" class="mt-3 font-semibold">{{ order.prompt.cancelled ? 'The prompt was cancelled.' : 'The payment did not go through.' }} Send the prompt again to try once more.</p>
      <p v-else class="mt-3 font-semibold">Press the button and a prompt comes to your phone ending {{ order.phoneEnding }}.</p>

      <div class="mt-5 grid gap-3 sm:grid-cols-2">
        <button type="button" class="btn bg-horizon !py-3.5 text-lg text-night hover:bg-white" :disabled="busy" @click="post('check')"><Icon name="check" :size="20" /> I have paid</button>
        <button type="button" class="btn border border-white/40 text-white hover:bg-white/10" :disabled="busy" @click="post('pay')">Send the prompt again</button>
      </div>
      <p v-if="message" role="status" class="mt-3 rounded-xl bg-white/10 px-3 py-2 text-sm font-semibold">{{ message }}</p>
      <p v-if="holdUntil" class="mt-4 text-sm text-lavender">We hold your items until {{ holdUntil }}. You can also pay with cash or M-Pesa at the counter.</p>
    </div>

    <!-- Pay at the shop -->
    <div v-else-if="order.status === 'placed'" class="mt-6 rounded-3xl bg-white p-5 shadow-sm sm:p-7">
      <p class="text-sm text-ink-soft">To pay when you collect</p>
      <p class="text-4xl font-extrabold text-night">{{ formatKes(owed) }}</p>
      <p class="mt-2 text-night">Bring your order number <span class="code-chip text-sm">{{ order.reference }}</span> to the shop. Pay with cash or M-Pesa at the counter.</p>
      <p v-if="holdUntil" class="mt-2 text-sm text-ink-soft">We hold your items until {{ holdUntil }}.</p>
    </div>

    <div v-else-if="order.status === 'ready'" class="mt-6 rounded-3xl bg-green-50 p-5 text-green-950 shadow-sm sm:p-7">
      <p class="flex items-center gap-2 text-xl font-bold"><Icon name="check" :size="22" /> Ready to collect</p>
      <p class="mt-1">Show the order number <span class="code-chip text-sm">{{ order.reference }}</span> at the counter.</p>
    </div>

    <!-- What was ordered -->
    <div class="mt-5 rounded-3xl bg-white p-5 shadow-sm sm:p-7">
      <h2 class="text-xl">Your items</h2>
      <ul class="mt-3 space-y-2">
        <li v-for="i in order.items" :key="i.productId" class="flex justify-between gap-3 text-night">
          <span>{{ i.quantity }} × {{ i.name }}</span><span class="shrink-0 font-semibold">{{ formatKes(i.unitPriceCents * i.quantity) }}</span>
        </li>
      </ul>
      <p class="mt-3 flex justify-between border-t border-line pt-3 text-lg font-extrabold text-night"><span>Total</span><span>{{ formatKes(order.totalCents) }}</span></p>
      <p v-if="order.paidCents > 0" class="mt-1 flex justify-between text-ink-soft"><span>Paid</span><span>{{ formatKes(order.paidCents) }}</span></p>
    </div>

    <div class="mt-6 flex flex-col gap-3">
      <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(`Hello ELLLATECH, a question about my order ${order.reference}.`)" target="_blank" rel="noopener" class="btn btn-primary"><Icon name="whatsapp" :size="20" /> Ask about this order</a>
      <NuxtLink to="/shop/" class="btn btn-outline">Back to the shop</NuxtLink>
    </div>
  </div>
</template>
