<script setup lang="ts">
const online = useRuntimeConfig().public.bookingApi
const { user, load } = useStaff()
useSeoMeta({ title: 'Staff sign in | ELLLATECH', robots: 'noindex, nofollow' })

const username = ref('')
const password = ref('')
const error = ref('')
const sending = ref(false)

onMounted(async () => {
  if (online && (await load())) await navigateTo('/staff/')
})

async function signIn() {
  error.value = ''
  sending.value = true
  try {
    user.value = await $fetch('/api/staff/login', { method: 'POST', body: { username: username.value.trim(), password: password.value } })
    password.value = ''
    await navigateTo('/staff/')
  } catch (err) {
    error.value = errorMessage(err, 'Could not sign in. Please try again.')
  } finally {
    sending.value = false
  }
}
const field = 'mt-1 block w-full rounded-xl border border-field bg-white px-4 py-3 text-night outline-none focus:border-deep focus:ring-2 focus:ring-soft/40'
</script>

<template>
  <section class="wrap max-w-sm py-16">
    <h1 class="text-3xl">Staff sign in</h1>
    <p v-if="!online" class="mt-4 text-ink-soft">The staff area runs on the ELLLATECH server, not on this test site.</p>
    <form v-else class="mt-6 space-y-4" @submit.prevent="signIn">
      <label class="block text-sm font-semibold text-ink-soft">Username
        <input v-model="username" type="text" autocomplete="username" autocapitalize="none" maxlength="40" required :class="field" />
      </label>
      <label class="block text-sm font-semibold text-ink-soft">Password
        <input v-model="password" type="password" autocomplete="current-password" maxlength="200" required :class="field" />
      </label>
      <p v-if="error" role="alert" class="text-sm font-semibold text-red-700">{{ error }}</p>
      <button type="submit" class="btn btn-primary w-full" :disabled="sending">{{ sending ? 'Signing in...' : 'Sign in' }}</button>
    </form>
  </section>
</template>
