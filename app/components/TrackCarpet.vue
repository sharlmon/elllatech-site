<script setup lang="ts">
// A carpet wash booking on the customer's tracking page.
import { formatKes } from '~~/server/utils/pricing'
import { STATUS_FLOW, SLOT_TEXT, formatDate, formatWhen, statusText, type BookingStatus, type Handover } from '~/data/booking'

export interface TrackedCarpet {
  kind: 'carpet'; reference: string; status: BookingStatus; firstName: string; handover: Handover; preferredDate: string; preferredSlot: string
  estimateCents: number | null; finalPriceCents: number | null; paidCents: number; items: { lengthFt: number; widthFt: number; label: string }[]
  events: { kind: string; status: string | null; priceCents: number | null; at: number }[]
}

const props = defineProps<{ booking: TrackedCarpet }>()
defineEmits<{ refresh: [] }>()
const contact = useContact()

const stepIndex = computed(() => STATUS_FLOW.indexOf(props.booking.status))
const when = (status: string) => props.booking.events.find(e => e.kind === 'status' && e.status === status)?.at ?? (status === 'received' ? props.booking.events[0]?.at : undefined)
</script>

<template>
  <div>
    <p class="eyebrow flex flex-wrap items-center gap-2">Carpet wash <span class="code-chip text-sm">{{ booking.reference }}</span></p>
    <h1 class="mt-2 text-3xl sm:text-4xl">Hello {{ booking.firstName }}, {{ statusText(booking.status, booking.handover).title.toLowerCase() }}.</h1>
    <p class="mt-2 text-lg text-ink-soft">{{ statusText(booking.status, booking.handover).text }}</p>

    <!-- Progress -->
    <ol v-if="booking.status !== 'cancelled'" class="mt-8 rounded-3xl bg-white p-5 shadow-sm sm:p-7">
      <li v-for="(s, i) in STATUS_FLOW" :key="s" class="relative flex gap-4 pb-6 last:pb-0">
        <span v-if="i < STATUS_FLOW.length - 1" class="absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5" :class="i < stepIndex ? 'bg-deep' : 'bg-line'" aria-hidden="true" />
        <span class="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold" :class="i < stepIndex ? 'bg-deep text-white' : i === stepIndex ? 'bg-horizon text-night ring-4 ring-soft/30' : 'bg-mist text-ink-soft'">
          <Icon v-if="i < stepIndex" name="check" :size="16" /><template v-else>{{ i + 1 }}</template>
        </span>
        <div class="pt-1">
          <p class="font-bold" :class="i <= stepIndex ? 'text-night' : 'text-ink-soft'">{{ statusText(s, booking.handover).title }}</p>
          <p v-if="i <= stepIndex && when(s)" class="text-sm text-ink-soft">{{ formatWhen(when(s)!) }}</p>
        </div>
      </li>
    </ol>

    <!-- Details -->
    <dl class="mt-5 grid gap-4 rounded-3xl bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-7">
      <div><dt class="text-sm text-ink-soft">Preferred day</dt><dd class="font-semibold text-night">{{ formatDate(booking.preferredDate) }}, {{ SLOT_TEXT[booking.preferredSlot] }}</dd></div>
      <div><dt class="text-sm text-ink-soft">Handover</dt><dd class="font-semibold text-night">{{ booking.handover === 'pickup' ? 'We collect and return' : 'You drop off and collect' }}</dd></div>
      <div class="sm:col-span-2">
        <dt class="text-sm text-ink-soft">Carpets</dt>
        <dd class="font-semibold text-night"><span v-for="(c, i) in booking.items" :key="i" class="block">{{ c.lengthFt }} x {{ c.widthFt }} ft<template v-if="c.label"> · {{ c.label }}</template></span></dd>
      </div>
      <div class="sm:col-span-2">
        <dt class="text-sm text-ink-soft">{{ booking.finalPriceCents !== null ? 'Price' : 'Estimated price' }}</dt>
        <dd class="text-2xl font-extrabold text-night">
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
