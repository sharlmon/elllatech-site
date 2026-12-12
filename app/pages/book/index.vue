<script setup lang="ts">
// The only value passed through the existing account guard is the handover choice.
const handover = ref<'pickup' | 'dropoff'>('pickup')
const online = useRuntimeConfig().public.bookingApi
const customer = useCustomer()
usePageSeo('Carpet wash collection', 'Choose home pick-up or drop-off at the ELLLATECH counter.')
</script>

<template>
  <LagoonPage eyebrow="Automatic carpet washing" icon="carpet">
    <template #intro><h1>Book a carpet wash</h1></template>
    <form class="lagoon-panel" @submit.prevent="navigateTo({ path: '/book/carpet/', query: { handover } })">
      <fieldset>
        <legend>How will we get your carpet?</legend>
        <label class="lagoon-choice">
          <Icon name="home" :size="25" />
          <span><strong>Pick-up</strong>Collect it from my home</span>
          <input v-model="handover" type="radio" name="handover" value="pickup" />
        </label>
        <label class="lagoon-choice">
          <Icon name="pin" :size="25" />
          <span><strong>Drop-off</strong>I’ll bring it to the counter</span>
          <input v-model="handover" type="radio" name="handover" value="dropoff" />
        </label>
      </fieldset>
      <button type="submit" class="btn btn-primary mt-6 w-full">Continue <Icon name="arrow-right" :size="20" /></button>
      <p v-if="online && !customer.user.value" class="mt-4 text-center text-ink-soft">Next, sign in or make an account to finish your booking.</p>
    </form>
  </LagoonPage>
</template>
