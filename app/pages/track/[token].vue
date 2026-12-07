<script setup lang="ts">
// A customer's booking progress, from their private link. Built in the browser only.
import { formatKes } from '~~/server/utils/pricing'
import { STATUS_FLOW, SLOT_TEXT, formatDate, formatWhen, statusText, type BookingStatus, type Handover } from '~/data/booking'

interface Tracked {
  reference: string; status: BookingStatus; firstName: string; handover: Handover; preferredDate: string; preferredSlot: string
  estimateCents: number | null; finalPriceCents: number | null; items: { lengthFt: number; widthFt: number; label: string }[]
  events: { kind: string; status: string | null; priceCents: number | null; at: number }[]
}

const route = useRoute()
const contact = useContact()
const online = useRuntimeConfig().public.bookingApi
useSeoMeta({ title: 'Your booking | ELLLATECH', robots: 'noindex, nofollow' })

const booking = ref<Tracked | null>(null)
const state = ref<'loading' | 'ok' | 'missing' | 'error' | 'offline'>(online ? 'loading' : 'offline')

async function load() {
  try {
    booking.value = await $fetch<Tracked>(`/api/track/${encodeURIComponent(String(route.params.token))}`)
    state.value = 'ok'
  } catch (err: unknown) {
    state.value = (err as { statusCode?: number }).statusCode === 404 ? 'missing' : 'error'
  }
}
onMounted(() => {
  if (online) load()
})

const stepIndex = computed(() => (booking.value ? STATUS_FLOW.indexOf(booking.value.status) : -1))
const when = (status: string) => booking.value?.events.find(e => e.kind === 'status' && e.status === status)?.at ?? (status === 'received' ? booking.value?.events[0]?.at : undefined)
</script>

<template>
  <div class="bg-mist">
    <section class="wrap max-w-xl pb-16 pt-8 sm:pt-12">
      <p v-if="state === 'loading'" class="py-20 text-center text-ink-soft">Loading your booking...</p>

      <div v-else-if="state !== 'ok'" class="rounded-3xl bg-white p-8 text-center shadow-sm">
        <h1 class="text-3xl">
          {{ state === 'missing' ? 'We could not find this booking' : state === 'offline' ? 'Tracking is not open yet' : 'Something went wrong' }}
        </h1>
        <p class="mt-3 text-ink-soft">
          <template v-if="state === 'missing'">The link may be incomplete, or a newer link was sent. Find it again with your booking number and phone number.</template>
          <template v-else-if="state === 'offline'">Message us with your booking number and we will tell you where it has got to.</template>
          <template v-else>Please try again in a moment.</template>
        </p>
        <div class="mt-6 flex flex-col gap-3">
          <NuxtLink v-if="state !== 'offline'" to="/track/" class="btn btn-primary">Find my booking</NuxtLink>
          <a v-if="contact.hasWhatsapp" :href="contact.whatsapp('Hello ELLLATECH, I would like to check on my carpet wash booking.')" target="_blank" rel="noopener" class="btn btn-outline"><Icon name="whatsapp" :size="20" /> Ask on WhatsApp</a>
        </div>
      </div>

      <template v-else-if="booking">
        <p class="eyebrow">Carpet wash · {{ booking.reference }}</p>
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
        </dl>

        <div class="mt-6 flex flex-col gap-3">
          <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(`Hello ELLLATECH, a question about my carpet wash booking ${booking.reference}.`)" target="_blank" rel="noopener" class="btn btn-primary"><Icon name="whatsapp" :size="20" /> Ask about this booking</a>
          <button type="button" class="btn btn-outline" @click="load">Refresh</button>
        </div>
      </template>
    </section>
  </div>
</template>
