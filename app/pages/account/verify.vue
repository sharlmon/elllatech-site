<script setup lang="ts">
// The link in the confirmation email.
const route = useRoute()
useHead({ meta: [{ name: 'robots', content: 'noindex' }] })
usePageSeo('Confirm your email', 'Confirm your ELLLATECH email address.')
const state = ref<'working' | 'ok' | 'bad'>('working')
const message = ref('')
onMounted(async () => {
  try {
    await $fetch('/api/account/verify', { method: 'POST', body: { token: String(route.query.token ?? '') } })
    state.value = 'ok'
    await useCustomer().load()
  } catch (err) {
    state.value = 'bad'
    message.value = apiMessage(err)
  }
})
</script>

<template>
  <LagoonPage eyebrow="Your account" icon="user">
    <template #intro>
      <h1 class="text-3xl">{{ state === 'ok' ? 'Email confirmed' : state === 'bad' ? 'Link not working' : 'Checking...' }}</h1>
    </template>
    <section class="lagoon-panel">
      <p v-if="state === 'bad'" class="mt-3 text-ink-soft">{{ message }}</p>
      <p v-else-if="state === 'ok'" class="mt-3 text-ink-soft">Thank you. Your account is ready.</p>
      <NuxtLink to="/account/" class="btn btn-primary mt-6">Go to my account</NuxtLink>
    </section>
  </LagoonPage>
</template>
