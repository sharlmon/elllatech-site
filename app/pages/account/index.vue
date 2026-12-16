<script setup lang="ts">
// One screen for everything about an account. Signed out: sign in, sign up, forgot password (Google
// too). Signed in: my jobs, my details, sign out.
const route = useRoute()
const customer = useCustomer()
usePageSeo('Your account', 'Sign in or make an ELLLATECH account to book a carpet wash, a repair or order from the shop, and follow it here.')
useHead({ meta: [{ name: 'robots', content: 'noindex' }] })

type Mode = 'signin' | 'signup' | 'forgot'
// Someone sent here on the way to booking is most often new: start them on sign-up.
const mode = ref<Mode>(route.query.mode === 'signup' || route.query.why === 'book' ? 'signup' : 'signin')
const name = ref('')
const email = ref('')
const phone = ref('')
const password = ref('')
const error = ref('')
const notice = ref('')
const busy = ref(false)
const reveal = ref(false)

function show(to: Mode) {
  mode.value = to
  error.value = ''
  notice.value = ''
  reveal.value = false
}

if (!customer.checked.value) await customer.load()

const next = computed(() => {
  const n = String(route.query.next ?? '')
  return n.startsWith('/') && !n.startsWith('//') ? n : ''
})

const destination = computed(() => {
  const path = next.value.split('?')[0]
  if (path === '/book/carpet/') return 'carpet wash'
  if (path === '/book/repair/') return 'device repair'
  if (path === '/shop/') return 'shop order'
  return ''
})

const handover = computed(() => {
  if (destination.value !== 'carpet wash') return ''
  const method = new URLSearchParams(next.value.split('?')[1]).get('handover')
  return method === 'dropoff' ? 'Counter drop-off' : method === 'pickup' ? 'Home pick-up' : ''
})

async function arrive() {
  if (next.value) await navigateTo(next.value)
}
if (customer.user.value && next.value) await arrive()

async function run(fn: () => Promise<void>) {
  error.value = ''
  notice.value = ''
  busy.value = true
  try {
    await fn()
  } catch (err) {
    error.value = apiMessage(err)
  } finally {
    busy.value = false
  }
}

const submit = () =>
  run(async () => {
    if (mode.value === 'forgot') {
      const result = await $fetch('/api/account/forgot', { method: 'POST', body: { email: email.value } })
      notice.value = result.available
        ? 'If you have an account, check your inbox and spam folder. Reset links work for one hour. If nothing arrives, contact the shop.'
        : 'Password reset by email is unavailable. Please contact the shop.'
      return
    }
    const url = mode.value === 'signup' ? '/api/account/register' : '/api/account/login'
    const body = mode.value === 'signup'
      ? { name: name.value, email: email.value, password: password.value, ...(phone.value.trim() ? { phone: phone.value } : {}) }
      : { email: email.value, password: password.value }
    customer.set(await $fetch(url, { method: 'POST', body }))
    password.value = ''
    await arrive()
    if (!next.value) await loadJobs()
  })

const withGoogle = (credential: string) =>
  run(async () => {
    customer.set(await $fetch('/api/account/google', { method: 'POST', body: { credential } }))
    await arrive()
    if (!next.value) await loadJobs()
  })

// ---- signed in ----
interface Job { kind: 'carpet' | 'repair' | 'order'; id: number; reference: string; status: string; createdAt: number }
const jobs = ref<Job[]>([])
const KIND = { carpet: 'Carpet wash', repair: 'Repair', order: 'Shop order' } as const
async function loadJobs() {
  if (!customer.user.value) return
  try {
    jobs.value = (await customer.api<{ jobs: Job[] }>('/api/account/jobs')).jobs
  } catch {
    jobs.value = []
  }
}
onMounted(loadJobs)

async function openJob(j: Job) {
  await run(async () => {
    const { token } = await customer.api<{ token: string }>('/api/account/jobs/open', { method: 'POST', body: { kind: j.kind, id: j.id } })
    await navigateTo(`/track/${token}/`)
  })
}

const editName = ref('')
const editPhone = ref('')
watch(() => customer.user.value, u => {
  editName.value = u?.name ?? ''
  editPhone.value = u?.phone ?? ''
}, { immediate: true })
const saved = ref(false)
const save = () =>
  run(async () => {
    const res = await customer.api<{ customer: CustomerUser }>('/api/account/me', { method: 'PATCH', body: { name: editName.value, phone: editPhone.value } })
    customer.user.value = res.customer
    saved.value = true
  })
const resend = () =>
  run(async () => {
    const result = await customer.api<{ accepted: boolean }>('/api/account/resend-verification', { method: 'POST' })
    notice.value = result.accepted
      ? 'Check your inbox and spam folder for the confirmation link.'
      : 'We could not send a confirmation link. Please try later or contact the shop.'
  })

const field = 'mt-1.5 block w-full rounded-xl border border-field bg-white px-4 py-3 text-night outline-none focus:border-deep focus:ring-2 focus:ring-soft/40'
const date = (t: number) => new Date(t).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })
</script>

<template>
  <LagoonPage :width="customer.user.value ? undefined : 'narrow'" :service="destination === 'device repair' || destination === 'shop order' ? 'ict' : 'carpet'">
    <template #intro>
      <template v-if="customer.user.value">
        <h1>Hello, <em>{{ customer.user.value.name.split(' ')[0] }}</em></h1>
        <p>{{ customer.user.value.email }}</p>
      </template>
      <template v-else>
        <h1>{{ mode === 'signup' ? 'Create your account' : mode === 'forgot' ? 'Reset your password' : 'Welcome back' }}</h1>
        <p v-if="mode === 'forgot'">Enter your email and we will send you a link.</p>
        <p v-else-if="destination" class="booking-context">
          <Icon :name="handover ? 'rug' : 'arrow-right'" :size="22" />
          <span>Continue your {{ destination }}<strong v-if="handover">{{ handover }}</strong></span>
        </p>
        <p v-else>Your bookings, repair quotes and orders in one place.</p>
      </template>
    </template>
    <section class="lagoon-panel">
      <!-- Signed in -->
      <template v-if="customer.user.value">
        <p v-if="!customer.user.value.verified" class="mt-4 rounded-2xl bg-sun-soft p-4 text-sm text-night">
          <span class="block">Your email is unconfirmed. Check your inbox or request a link.</span>
          <button type="button" class="font-semibold underline" :disabled="busy" @click="resend">Request link</button>
        </p>
        <p v-if="notice" role="status" class="mt-3 text-sm font-semibold text-deep">{{ notice }}</p>

        <div class="mt-6 grid grid-cols-3 gap-2">
          <NuxtLink to="/book/" class="lagoon-shortcut"><span class="text-deep"><Icon name="carpet" :size="22" /></span><span class="text-sm font-semibold text-night">Carpet wash</span></NuxtLink>
          <NuxtLink no-prefetch to="/book/repair/" class="lagoon-shortcut"><span class="text-deep"><Icon name="wrench" :size="22" /></span><span class="text-sm font-semibold text-night">Repair</span></NuxtLink>
          <NuxtLink to="/shop/" class="lagoon-shortcut"><span class="text-deep"><Icon name="bag" :size="22" /></span><span class="text-sm font-semibold text-night">Shop</span></NuxtLink>
        </div>

        <h2 class="mt-8 text-xl">My bookings and orders</h2>
        <ul v-if="jobs.length" class="mt-3 space-y-2">
          <li v-for="j in jobs" :key="`${j.kind}${j.id}`">
            <button type="button" class="flex w-full items-center justify-between rounded-2xl bg-white p-4 text-left shadow-sm active:scale-[0.99]" :disabled="busy" @click="openJob(j)">
              <span><span class="block font-semibold text-night">{{ KIND[j.kind] }} · {{ j.reference }}</span><span class="block text-sm capitalize text-ink-soft">{{ j.status.replace('_', ' ') }} · {{ date(j.createdAt) }}</span></span>
              <Icon name="chevron-right" :size="18" class="text-ink-soft" />
            </button>
          </li>
        </ul>
        <p v-else class="mt-3 rounded-2xl bg-white p-4 text-ink-soft shadow-sm">Nothing yet. Pick a service above to make your first booking.</p>

        <h2 class="mt-8 text-xl">My details</h2>
        <form class="mt-3 space-y-4" novalidate @submit.prevent="save">
          <label class="block text-sm font-semibold text-ink-soft">Name<input v-model="editName" type="text" maxlength="80" autocomplete="name" :class="field" /></label>
          <label class="block text-sm font-semibold text-ink-soft">Phone number<input v-model="editPhone" type="tel" maxlength="20" inputmode="tel" autocomplete="tel" placeholder="0712 345 678" :class="field" /></label>
          <p v-if="error" role="alert" class="text-sm font-semibold text-red-700">{{ error }}</p>
          <p v-if="saved" role="status" class="text-sm font-semibold text-deep">Saved.</p>
          <button type="submit" class="btn btn-primary w-full" :disabled="busy">Save</button>
        </form>
        <button type="button" class="btn btn-outline mt-4 w-full" @click="customer.logout()">Sign out</button>
      </template>

      <!-- Signed out -->
      <template v-else>
        <div v-if="mode !== 'forgot'" class="auth-switch" role="group" aria-label="Sign in or create an account">
          <button type="button" :aria-pressed="mode === 'signin'" @click="show('signin')">Sign in</button>
          <button type="button" :aria-pressed="mode === 'signup'" @click="show('signup')">Create account</button>
        </div>
        <template v-if="mode !== 'forgot' && $config.public.googleClientId">
          <GoogleButton @credential="withGoogle" @failed="error = 'Google sign-in could not start. Use your email and password instead.'" />
          <p class="auth-or">or</p>
        </template>
        <form class="space-y-4" novalidate @submit.prevent="submit">
          <label v-if="mode === 'signup'" class="block text-sm font-semibold text-night">Name<input v-model="name" type="text" maxlength="80" autocomplete="name" :class="field" /></label>
          <label class="block text-sm font-semibold text-night">Email<input v-model="email" type="email" maxlength="254" autocomplete="email" inputmode="email" :class="field" /></label>
          <label v-if="mode === 'signup'" class="block text-sm font-semibold text-night">Phone number <span class="font-normal text-ink-soft">(optional)</span><input v-model="phone" type="tel" maxlength="20" inputmode="tel" autocomplete="tel" placeholder="0712 345 678" :class="field" /></label>
          <div v-if="mode !== 'forgot'">
            <div class="flex items-center justify-between gap-3">
              <label for="account-password" class="text-sm font-semibold text-night">Password</label>
              <button v-if="mode === 'signin'" type="button" class="auth-link -my-2" @click="show('forgot')">Forgot your password?</button>
            </div>
            <div class="auth-password">
              <input id="account-password" v-model="password" :type="reveal ? 'text' : 'password'" maxlength="200" :autocomplete="mode === 'signup' ? 'new-password' : 'current-password'" :aria-describedby="mode === 'signup' ? 'password-help' : undefined" :class="field" />
              <button type="button" :aria-pressed="reveal" aria-controls="account-password" @click="reveal = !reveal">{{ reveal ? 'Hide' : 'Show' }}<span class="sr-only"> password</span></button>
            </div>
            <p v-if="mode === 'signup'" id="password-help" class="mt-1.5 text-sm text-ink-soft">At least 10 characters. A few words together works well.</p>
          </div>
          <p v-if="error" role="alert" class="text-sm font-semibold text-red-700">{{ error }}</p>
          <p v-if="notice" role="status" class="text-sm font-semibold text-deep">{{ notice }}</p>
          <button type="submit" class="btn btn-primary w-full" :disabled="busy">{{ busy ? 'Please wait...' : mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Send the link' : 'Sign in' }}</button>
        </form>
        <p v-if="mode === 'signup'" class="mt-4 text-center text-sm text-ink-soft">How we use your details: <NuxtLink to="/privacy/" class="font-semibold text-deep underline">privacy notice</NuxtLink>.</p>
        <p v-if="mode === 'forgot'" class="mt-4 text-center"><button type="button" class="auth-link" @click="show('signin')">Back to sign in</button></p>
      </template>
    </section>
  </LagoonPage>
</template>
