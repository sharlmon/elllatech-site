<script setup lang="ts">
// A carpet wash booking on the customer's tracking page.
import { formatKes } from '~~/server/utils/pricing'
import { STATUS_FLOW, SLOT_TEXT, formatDate, statusText, type BookingStatus, type Handover } from '~/data/booking'

export interface TrackedCarpet {
  kind: 'carpet'; reference: string; status: BookingStatus; firstName: string; handover: Handover; preferredDate: string; preferredSlot: string
  quoteOnly?: boolean; estimateCents: number | null; finalPriceCents: number | null; paidCents: number; items: { lengthFt: number; widthFt: number; label: string }[]
  events: { kind: string; status: string | null; priceCents: number | null; at: number }[]
}

const props = defineProps<{ booking: TrackedCarpet }>()
defineEmits<{ refresh: [] }>()
const contact = useContact()

const stepIndex = computed(() => STATUS_FLOW.indexOf(props.booking.status))
const CARPET_ICONS: Record<string, string> = { received: 'list', confirmed: 'check', collected: 'carpet', washing: 'laundry', ready: 'clock', completed: 'home' }
const timeline = computed(() => STATUS_FLOW.map(s => ({
  key: s,
  title: statusText(s, props.booking.handover).title,
  icon: CARPET_ICONS[s] ?? 'check',
  at: when(s),
  // The only date the booking holds is the day the customer chose for handing the carpets over.
  note: s === 'collected' && STATUS_FLOW.indexOf(props.booking.status) < STATUS_FLOW.indexOf('collected')
    ? `${props.booking.handover === 'pickup' ? 'Planned collection' : 'Planned drop-off'}: ${formatDate(props.booking.preferredDate)}, ${SLOT_TEXT[props.booking.preferredSlot]?.toLowerCase()}`
    : undefined
})))
function when(status: string) {
  return props.booking.events.find(e => e.kind === 'status' && e.status === status)?.at ?? (status === 'received' ? props.booking.events[0]?.at : undefined)
}
</script>

<template>
  <div>
    <p class="eyebrow flex flex-wrap items-center gap-2">Carpet wash <span class="code-chip text-sm">{{ booking.reference }}</span></p>
    <h2 class="mt-3">{{ statusText(booking.status, booking.handover).title }}</h2>
    <p class="mt-2 text-lg text-ink-soft">{{ statusText(booking.status, booking.handover).text }}</p>

    <!-- Progress -->
    <JobTimeline v-if="booking.status !== 'cancelled'" :steps="timeline" :current="stepIndex" />

    <!-- Details -->
    <dl class="mt-5 grid gap-4 rounded-3xl bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-7">
      <div><dt class="text-sm text-ink-soft">Preferred day</dt><dd class="font-semibold text-night">{{ formatDate(booking.preferredDate) }}, {{ SLOT_TEXT[booking.preferredSlot] }}</dd></div>
      <div><dt class="text-sm text-ink-soft">Handover</dt><dd class="font-semibold text-night">{{ booking.handover === 'pickup' ? 'We collect and return' : 'You drop off and collect' }}</dd></div>
      <div class="sm:col-span-2">
        <dt class="text-sm text-ink-soft">Carpets</dt>
        <dd v-if="booking.quoteOnly && !booking.items.length" class="font-semibold text-night">You asked for a quote. We measure the carpets, send you the price, and wash only after you agree.</dd>
        <dd v-else class="font-semibold text-night"><span v-for="(c, i) in booking.items" :key="i" class="block">{{ c.lengthFt }} x {{ c.widthFt }} ft<template v-if="c.label"> · {{ c.label }}</template></span></dd>
      </div>
      <div class="sm:col-span-2">
        <dt class="text-sm text-ink-soft">{{ booking.finalPriceCents !== null ? 'Price' : 'Estimated price' }}</dt>
        <dd class="text-2xl font-semibold text-night">
          <template v-if="booking.finalPriceCents !== null">{{ formatKes(booking.finalPriceCents) }}</template>
          <template v-else-if="booking.estimateCents !== null">{{ formatKes(booking.estimateCents) }}</template>
          <template v-else>We will confirm the price</template>
        </dd>
      </div>
      <div v-if="booking.paidCents > 0" class="sm:col-span-2">
        <dt class="text-sm text-ink-soft">Paid</dt>
        <dd class="font-semibold text-night">{{ formatKes(booking.paidCents) }}<template v-if="booking.finalPriceCents !== null && booking.paidCents >= booking.finalPriceCents"> · fully paid</template></dd>
      </div>
    </dl>

    <div class="mt-6 flex flex-col gap-3">
      <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(`Hello ELLLATECH, a question about my carpet wash booking ${booking.reference}.`)" target="_blank" rel="noopener" class="btn btn-primary"><Icon name="whatsapp" :size="20" /> Ask about this booking</a>
      <button type="button" class="btn btn-outline" @click="$emit('refresh')">Refresh</button>
    </div>
  </div>
</template>
