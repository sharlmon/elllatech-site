<script setup lang="ts">
// Lost the tracking link? The booking number and phone number find it again (and issue a new link).
const contact = useContact()
const online = useRuntimeConfig().public.bookingApi
usePageSeo('Track your booking', 'Check on your ELLLATECH carpet wash booking or repair with your booking number and phone number.')

const reference = ref('')
const phone = ref('')
const error = ref('')
const sending = ref(false)

async function find() {
  error.value = ''
  if (!reference.value.trim() || !phone.value.trim()) {
    error.value = 'Enter your booking number and phone number.'
    return
  }
  sending.value = true
  try {
    const { token } = await $fetch<{ token: string }>('/api/track/lookup', { method: 'POST', body: { reference: reference.value.trim(), phone: phone.value.trim() } })
    await navigateTo(`/track/${token}/`)
  } catch (err: unknown) {
    error.value = (err as { data?: { data?: { message?: string } } }).data?.data?.message ?? 'Something went wrong. Please try again.'
  } finally {
    sending.value = false
  }
}
const field = 'mt-1 block w-full rounded-xl border border-field bg-white px-4 py-3 text-night outline-none focus:border-deep focus:ring-2 focus:ring-soft/40'
</script>

<template>
  <LagoonPage eyebrow="Job tracking" icon="box">
    <template #intro>
      <h1>Track your <em>job</em></h1>
      <p>Check a carpet wash, device repair or shop order.</p>
    </template>
    <section class="lagoon-panel">
      <template v-if="online">
        <h2>Find your booking</h2>
        <p class="mt-2 mb-5 text-ink-soft">Use the number starting with CW, RP or SH and the phone number you booked with.</p>
        <form class="space-y-4" novalidate @submit.prevent="find">
          <label class="block text-sm font-semibold text-ink-soft">Booking number
            <input v-model="reference" type="text" maxlength="20" placeholder="CW-7K3Q9M" autocapitalize="characters" spellcheck="false" :class="field" />
          </label>
          <label class="block text-sm font-semibold text-ink-soft">Phone number
            <input v-model="phone" autocomplete="tel" type="tel" maxlength="20" inputmode="tel" placeholder="0712 345 678" :class="field" />
          </label>
          <p v-if="error" role="alert" class="text-sm font-semibold text-red-700">{{ error }}</p>
          <button type="submit" class="btn btn-primary w-full" :disabled="sending">{{ sending ? 'Looking...' : 'Find my booking' }}</button>
        </form>
      </template>
      <p v-else class="mt-3 text-ink-soft">Online tracking is not open yet. Message us with your booking number and we will tell you where it has got to.</p>
      <a v-if="contact.hasWhatsapp" :href="contact.whatsapp('Hello ELLLATECH, I would like to check on my booking.')" target="_blank" rel="noopener" class="btn btn-outline mt-5 w-full"><Icon name="whatsapp" :size="20" /> Ask on WhatsApp</a>
    </section>
  </LagoonPage>
</template>
