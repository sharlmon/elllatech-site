<script setup lang="ts">
// A customer's carpet wash booking, repair or shop order, from their private link. Built in the browser only.
import type { TrackedCarpet } from '~/components/TrackCarpet.vue'
import type { TrackedRepair } from '~/components/TrackRepair.vue'
import type { TrackedOrder } from '~/components/TrackOrder.vue'

const route = useRoute()
const contact = useContact()
const online = useRuntimeConfig().public.bookingApi
useSeoMeta({ title: 'Your booking | ELLLATECH', robots: 'noindex, nofollow' })

const token = computed(() => String(route.params.token))
const tracked = ref<TrackedCarpet | TrackedRepair | TrackedOrder | null>(null)
const state = ref<'loading' | 'ok' | 'missing' | 'error' | 'offline'>(online ? 'loading' : 'offline')

async function load() {
  try {
    tracked.value = await $fetch<TrackedCarpet | TrackedRepair | TrackedOrder>(`/api/track/${encodeURIComponent(token.value)}`)
    state.value = 'ok'
  } catch (err: unknown) {
    state.value = (err as { statusCode?: number }).statusCode === 404 ? 'missing' : 'error'
  }
}
onMounted(() => {
  if (online) load()
})
</script>

<template>
  <LagoonPage eyebrow="Private tracking" icon="box" :service="tracked?.kind === 'repair' || tracked?.kind === 'order' ? 'ict' : 'laundry'">
    <template #intro>
      <h1>Job <em>progress</em></h1>
      <p>Keep this link private. Anyone with the link can see the job and respond to a repair quote.</p>
    </template>
    <section class="lagoon-panel">
      <p v-if="state === 'loading'" class="py-20 text-center text-ink-soft">Loading your booking...</p>

      <div v-else-if="state !== 'ok'" class="rounded-3xl bg-white p-8 text-center shadow-sm">
        <h2>
          {{ state === 'missing' ? 'We could not find this booking' : state === 'offline' ? 'Tracking is not open yet' : 'Something went wrong' }}
        </h2>
        <p class="mt-3 text-ink-soft">
          <template v-if="state === 'missing'">The link may be incomplete, or a newer link was sent. Find it again with your booking number and phone number.</template>
          <template v-else-if="state === 'offline'">Message us with your booking number and we will tell you where it has got to.</template>
          <template v-else>Please try again in a moment.</template>
        </p>
        <div class="mt-6 flex flex-col gap-3">
          <NuxtLink v-if="state !== 'offline'" to="/track/" class="btn btn-primary">Find my booking</NuxtLink>
          <a v-if="contact.hasWhatsapp" :href="contact.whatsapp('Hello ELLLATECH, I would like to check on my booking.')" target="_blank" rel="noopener" class="btn btn-outline"><Icon name="whatsapp" :size="20" /> Ask on WhatsApp</a>
        </div>
      </div>

      <TrackRepair v-else-if="tracked?.kind === 'repair'" :repair="tracked" :token="token" @refresh="load" @updated="tracked = $event" />
      <TrackOrder v-else-if="tracked?.kind === 'order'" :order="tracked" :token="token" @updated="tracked = $event" />
      <TrackCarpet v-else-if="tracked?.kind === 'carpet'" :booking="tracked" @refresh="load" />
    </section>
  </LagoonPage>
</template>
