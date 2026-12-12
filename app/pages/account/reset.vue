<script setup lang="ts">
// Choose a new password with the link from the reset email.
const route = useRoute()
useHead({ meta: [{ name: 'robots', content: 'noindex' }] })
usePageSeo('Choose a new password', 'Choose a new password for your ELLLATECH account.')
const password = ref('')
const error = ref('')
const done = ref(false)
const busy = ref(false)
async function submit() {
  error.value = ''
  busy.value = true
  try {
    await $fetch('/api/account/reset', { method: 'POST', body: { token: String(route.query.token ?? ''), password: password.value } })
    done.value = true
  } catch (err) {
    error.value = apiMessage(err)
  } finally {
    busy.value = false
  }
}
const field = 'mt-1 block w-full rounded-xl border border-field bg-white px-4 py-3 text-night outline-none focus:border-deep focus:ring-2 focus:ring-soft/40'
</script>

<template>
  <LagoonPage eyebrow="Your account" icon="user">
    <template #intro>
      <h1 class="text-3xl">Choose a new password</h1>
    </template>
    <section class="lagoon-panel">
      <div v-if="done" class="mt-6 rounded-3xl bg-white p-6 shadow-sm">
        <p class="text-ink-soft">Your password is changed. You were signed out everywhere, so sign in again.</p>
        <NuxtLink to="/account/" class="btn btn-primary mt-5 w-full">Sign in</NuxtLink>
      </div>
      <form v-else class="space-y-4" novalidate @submit.prevent="submit">
        <label class="block text-sm font-semibold text-ink-soft">New password
          <input v-model="password" type="password" maxlength="200" autocomplete="new-password" :class="field" />
          <span class="mt-1 block text-xs font-normal">At least 10 characters.</span>
        </label>
        <p v-if="error" role="alert" class="text-sm font-semibold text-red-700">{{ error }}</p>
        <button type="submit" class="btn btn-primary w-full" :disabled="busy">{{ busy ? 'Please wait...' : 'Save new password' }}</button>
      </form>
    </section>
  </LagoonPage>
</template>
