<script setup lang="ts">
// A device repair on the customer's tracking page, where they also answer the quote.
import { formatKes } from '~~/server/utils/pricing'
import { SLOT_TEXT, formatDate, formatWhen } from '~/data/booking'
import { DEVICE_TEXT, PROBLEM_TEXT, REPAIR_FLOW, repairStatusText, type QuoteResponse, type RepairStatus } from '~/data/repair'

export interface TrackedRepair {
  kind: 'repair'; reference: string; status: RepairStatus; firstName: string; deviceType: string; brand: string; model: string; problem: string
  preferredDate: string; preferredSlot: string; quoteCents: number | null; quoteText: string; quoteResponse: QuoteResponse; finalPriceCents: number | null; paidCents: number
  events: { kind: string; status: string | null; priceCents: number | null; at: number }[]
}

const props = defineProps<{ repair: TrackedRepair; token: string }>()
const emit = defineEmits<{ refresh: []; updated: [repair: TrackedRepair] }>()
const contact = useContact()

const text = computed(() => repairStatusText(props.repair.status, props.repair.quoteResponse))
const stepIndex = computed(() => REPAIR_FLOW.indexOf(props.repair.status))
const when = (status: string) => props.repair.events.find(e => e.kind === 'status' && e.status === status)?.at ?? (status === 'received' ? props.repair.events[0]?.at : undefined)
const waiting = computed(() => props.repair.status === 'quoted' && props.repair.quoteCents !== null && props.repair.quoteResponse === null)

// Declining is asked twice, so a slip of the thumb does not turn down the repair.
const confirmDecline = ref(false)
const sending = ref(false)
const error = ref('')
async function answer(decision: 'approved' | 'declined') {
  error.value = ''
  sending.value = true
  try {
    emit('updated', await $fetch<TrackedRepair>(`/api/track/${encodeURIComponent(props.token)}/quote`, { method: 'POST', body: { decision } }))
    confirmDecline.value = false
  } catch (err: unknown) {
    error.value = (err as { data?: { data?: { message?: string } } }).data?.data?.message ?? 'Could not send your answer. Please try again, or message us.'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <div>
    <p class="eyebrow flex flex-wrap items-center gap-2">Repair <span class="code-chip text-sm">{{ repair.reference }}</span></p>
    <h1 class="mt-2 text-3xl sm:text-4xl">Hello {{ repair.firstName }}, {{ text.title.toLowerCase() }}.</h1>
    <p class="mt-2 text-lg text-ink-soft">{{ text.text }}</p>

    <!-- The quote, and the customer's answer -->
    <div v-if="repair.quoteCents !== null && repair.status !== 'cancelled'" class="mt-6 rounded-3xl p-5 shadow-sm sm:p-7" :class="waiting ? 'bg-night text-white' : 'bg-white'">
      <p class="text-sm" :class="waiting ? 'text-lavender' : 'text-ink-soft'">Our quote</p>
      <p class="text-4xl font-extrabold">{{ formatKes(repair.quoteCents) }}</p>
      <p v-if="repair.quoteText" class="mt-2 whitespace-pre-line" :class="waiting ? 'text-white' : 'text-night'">{{ repair.quoteText }}</p>

      <template v-if="waiting">
        <div v-if="!confirmDecline" class="mt-5 grid gap-3 sm:grid-cols-2">
          <button type="button" class="btn bg-horizon !py-3.5 text-lg text-night hover:bg-white" :disabled="sending" @click="answer('approved')"><Icon name="check" :size="20" /> Yes, repair it</button>
          <button type="button" class="btn border border-white/40 text-white hover:bg-white/10" :disabled="sending" @click="confirmDecline = true">No, thank you</button>
        </div>
        <div v-else class="mt-5 rounded-2xl bg-white/10 p-4">
          <p class="font-semibold">Decline the repair? Your device will be ready to collect, not repaired.</p>
          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <button type="button" class="btn bg-white text-night" :disabled="sending" @click="answer('declined')">Yes, decline</button>
            <button type="button" class="btn border border-white/40 text-white" :disabled="sending" @click="confirmDecline = false">Go back</button>
          </div>
        </div>
        <p v-if="error" role="alert" class="mt-3 rounded-xl bg-white/10 px-3 py-2 text-sm font-semibold">{{ error }}</p>
        <p class="mt-4 text-sm text-lavender">Questions about the quote? <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(`Hello ELLLATECH, a question about the quote for my repair ${repair.reference}.`)" target="_blank" rel="noopener" class="font-semibold text-white underline">Message us</a><template v-else>Call or visit us</template> before you answer.</p>
      </template>
      <p v-else-if="repair.quoteResponse" class="mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold" :class="repair.quoteResponse === 'approved' ? 'bg-green-100 text-green-900' : 'bg-mist text-night'">
        <Icon v-if="repair.quoteResponse === 'approved'" name="check" :size="16" /> {{ repair.quoteResponse === 'approved' ? 'You approved this quote' : 'You declined this quote' }}
      </p>
    </div>

    <!-- Progress -->
    <ol v-if="repair.status !== 'cancelled'" class="mt-6 rounded-3xl bg-white p-5 shadow-sm sm:p-7">
      <li v-for="(s, i) in REPAIR_FLOW" :key="s" class="relative flex gap-4 pb-6 last:pb-0">
        <span v-if="i < REPAIR_FLOW.length - 1" class="absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5" :class="i < stepIndex ? 'bg-deep' : 'bg-line'" aria-hidden="true" />
        <span class="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold" :class="i < stepIndex ? 'bg-deep text-white' : i === stepIndex ? 'bg-horizon text-night ring-4 ring-soft/30' : 'bg-mist text-ink-soft'">
          <Icon v-if="i < stepIndex" name="check" :size="16" /><template v-else>{{ i + 1 }}</template>
        </span>
        <div class="pt-1">
          <p class="font-bold" :class="i <= stepIndex ? 'text-night' : 'text-ink-soft'">{{ i === stepIndex ? text.title : repairStatusText(s).title }}</p>
          <p v-if="i <= stepIndex && when(s)" class="text-sm text-ink-soft">{{ formatWhen(when(s)!) }}</p>
        </div>
      </li>
    </ol>

    <!-- Details -->
    <dl class="mt-5 grid gap-4 rounded-3xl bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-7">
      <div><dt class="text-sm text-ink-soft">Device</dt><dd class="font-semibold text-night">{{ DEVICE_TEXT[repair.deviceType] }}, {{ [repair.brand, repair.model].filter(Boolean).join(" ") }}</dd></div>
      <div><dt class="text-sm text-ink-soft">Problem</dt><dd class="font-semibold text-night">{{ PROBLEM_TEXT[repair.problem] }}</dd></div>
      <div><dt class="text-sm text-ink-soft">Bringing it in</dt><dd class="font-semibold text-night">{{ formatDate(repair.preferredDate) }}, {{ SLOT_TEXT[repair.preferredSlot] }}</dd></div>
      <div v-if="repair.finalPriceCents !== null"><dt class="text-sm text-ink-soft">Price</dt><dd class="text-2xl font-extrabold text-night">{{ formatKes(repair.finalPriceCents) }}</dd></div>
      <div v-if="repair.paidCents > 0"><dt class="text-sm text-ink-soft">Paid</dt><dd class="font-semibold text-night">{{ formatKes(repair.paidCents) }}<template v-if="repair.finalPriceCents !== null && repair.paidCents >= repair.finalPriceCents"> · fully paid</template></dd></div>
    </dl>

    <div class="mt-6 flex flex-col gap-3">
      <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(`Hello ELLLATECH, a question about my repair ${repair.reference}.`)" target="_blank" rel="noopener" class="btn btn-primary"><Icon name="whatsapp" :size="20" /> Ask about this repair</a>
      <button type="button" class="btn btn-outline" @click="$emit('refresh')">Refresh</button>
    </div>
  </div>
</template>
