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
  <div class="bg-mist">
    <section class="wrap max-w-md pb-16 pt-10 sm:pt-14">
      <h1 class="text-4xl !font-extrabold">Track your booking</h1>
      <template v-if="online">
        <p class="mt-3 text-ink-soft">Enter the number we gave you (it starts with CW for a carpet wash or RP for a repair) and the phone number you booked with.</p>
        <form class="mt-6 space-y-4 rounded-3xl bg-white p-6 shadow-sm" novalidate @submit.prevent="find">
          <label class="block text-sm font-semibold text-ink-soft">Booking number
            <input v-model="reference" type="text" maxlength="20" placeholder="CW-7K3Q9M" autocapitalize="characters" :class="field" />
          </label>
          <label class="block text-sm font-semibold text-ink-soft">Phone number
            <input v-model="phone" type="tel" maxlength="20" inputmode="tel" placeholder="0712 345 678" :class="field" />
          </label>
          <p v-if="error" role="alert" class="text-sm font-semibold text-red-700">{{ error }}</p>
          <button type="submit" class="btn btn-primary w-full" :disabled="sending">{{ sending ? 'Looking...' : 'Find my booking' }}</button>
        </form>
      </template>
      <p v-else class="mt-3 text-ink-soft">Online tracking is not open yet. Message us with your booking number and we will tell you where it has got to.</p>
      <a v-if="contact.hasWhatsapp" :href="contact.whatsapp('Hello ELLLATECH, I would like to check on my booking.')" target="_blank" rel="noopener" class="btn btn-outline mt-5 w-full"><Icon name="whatsapp" :size="20" /> Ask on WhatsApp</a>
    </section>
  </div>
</template>
