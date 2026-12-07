<script setup lang="ts">
const online = useRuntimeConfig().public.bookingApi
const base = useRuntimeConfig().app.baseURL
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
const field = 'mt-1.5 block w-full rounded-[11px] border border-field bg-white px-4 py-3 text-night outline-none focus:border-deep focus:ring-2 focus:ring-soft/40'
</script>

<template>
  <div class="auth-frame">
    <div class="auth-card">
      <div class="auth-visual">
        <Photo name="team-1" sizes="(min-width: 861px) 55vw, 100vw" priority alt="" />
        <div>
          <p class="eyebrow">ELLLATECH staff</p>
          <h1 class="mt-3 max-w-[14ch] text-[clamp(1.9rem,3.9vw,3.6rem)] !leading-none">Bookings, repairs and orders in one place.</h1>
        </div>
      </div>
      <div class="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
        <NuxtLink to="/" class="self-start" aria-label="ELLLATECH website"><img :src="`${base}brand/ELLLATECH-logo.svg`" alt="ELLLATECH Horizon Limited" width="160" height="70" class="h-12 w-auto" /></NuxtLink>
        <h2 class="mt-8 text-3xl !font-normal">Sign in</h2>
        <p class="mt-1 text-ink-soft">With the username and password the owner gave you.</p>
        <p v-if="!online" class="mt-6 rounded-2xl bg-grouped p-4 text-ink-soft">The staff area runs on the ELLLATECH server, not on this test site.</p>
        <form v-else class="mt-7 max-w-md space-y-4" @submit.prevent="signIn">
          <label class="block text-sm font-semibold text-ink-soft">Username
            <input v-model="username" type="text" autocomplete="username" autocapitalize="none" maxlength="40" required :class="field" />
          </label>
          <label class="block text-sm font-semibold text-ink-soft">Password
            <input v-model="password" type="password" autocomplete="current-password" maxlength="200" required :class="field" />
          </label>
          <p v-if="error" role="alert" class="text-sm font-semibold text-red-700">{{ error }}</p>
          <button type="submit" class="btn btn-primary w-full" :disabled="sending">{{ sending ? 'Signing in...' : 'Sign in' }}</button>
        </form>
      </div>
    </div>
  </div>
</template>
