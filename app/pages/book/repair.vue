<script setup lang="ts">
definePageMeta({ middleware: 'account' })
const customerSession = useCustomer()
// Device repair booking. On the Node server it saves the repair and gives a reference and a private
// tracking link, where the customer later approves or declines the quote. On GitHub Pages (no
// server) it sends the same details by WhatsApp instead.
import { SLOT_TEXT } from '~/data/booking'
import { DEVICE_TEXT, PROBLEM_TEXT } from '~/data/repair'

const contact = useContact()
const source = useState<string>('scan-source', () => '')
const online = useRuntimeConfig().public.bookingApi

usePageSeo('Book a phone or laptop repair', 'Book a phone, tablet or laptop repair with ELLLATECH. We check it, send you a quote to approve, and you follow the repair online.')

const deviceType = ref<'phone' | 'tablet' | 'laptop' | 'other'>('phone')
const brand = ref('')
const model = ref('')
const problem = ref<keyof typeof PROBLEM_TEXT>('screen')
const description = ref('')
const nairobiDate = (offsetDays = 0) => new Date(Date.now() + 3 * 3600_000 + offsetDays * 86400_000).toISOString().slice(0, 10)
const preferredDate = ref(nairobiDate(0))
const preferredSlot = ref<'morning' | 'afternoon' | 'evening'>('morning')
const name = ref(customerSession.user.value?.name ?? '')
const phone = ref(customerSession.user.value?.phone ?? '')
const website = ref('') // honeypot

const sending = ref(false)
const errors = ref<Record<string, string>>({})
const formError = ref('')
const done = ref<{ reference: string; token: string } | null>(null)

function payload() {
  return {
    name: name.value.trim(),
    phone: phone.value.trim(),
    deviceType: deviceType.value,
    ...(brand.value.trim() ? { brand: brand.value.trim() } : {}),
    ...(model.value.trim() ? { model: model.value.trim() } : {}),
    problem: problem.value,
    ...(description.value.trim() ? { description: description.value.trim() } : {}),
    preferredDate: preferredDate.value,
    preferredSlot: preferredSlot.value,
    ...(source.value ? { source: source.value } : {}),
    ...(website.value ? { website: website.value } : {})
  }
}

function whatsappText() {
  const p = payload()
  return [
    'Hello ELLLATECH, I would like to book a repair.',
    '',
    `Device: ${DEVICE_TEXT[p.deviceType]}${p.brand ? `, ${p.brand}` : ''}${p.model ? ` ${p.model}` : ''}`,
    `Problem: ${PROBLEM_TEXT[p.problem]}`,
    ...(p.description ? [`Details: ${p.description}`] : []),
    `I can bring it: ${p.preferredDate}, ${SLOT_TEXT[p.preferredSlot]}`,
    `Name: ${p.name}`,
    `Phone: ${p.phone}`
  ].join('\n')
}

// The form is in three steps; each checks only its own fields before moving on.
const STEPS = ['What needs repair', 'Notes and day', 'Your details']
const step = ref(1)
const STEP_OF = (key: string) => (key === 'brand' || key === 'model' || key === 'deviceType' || key === 'problem' ? 1 : key === 'description' || key === 'preferredDate' ? 2 : 3)
const formTop = ref<HTMLElement | null>(null)

async function goTo(n: number, focusSelector = 'input:not(.sr-only), select, textarea') {
  step.value = n
  formError.value = ''
  await nextTick()
  formTop.value?.scrollIntoView({ behavior: 'auto', block: 'start' })
  document.querySelector(`[data-step="${n}"]`)?.querySelector<HTMLElement>(focusSelector)?.focus({ preventScroll: true })
}

function checkStep(only?: number) {
  const all = allErrors()
  const mine = Object.fromEntries(Object.entries(all).filter(([k]) => only === undefined || STEP_OF(k) === only))
  const others = Object.fromEntries(Object.entries(errors.value).filter(([k]) => only !== undefined && STEP_OF(k) !== only))
  errors.value = { ...others, ...mine }
  return Object.keys(mine).length === 0
}

async function showFirstError() {
  const first = Object.keys(errors.value).map(STEP_OF).sort()[0]
  if (first === undefined) return
  formError.value = 'Please check the highlighted fields.'
  await nextTick()
  if (first !== step.value) await goTo(first, '[aria-invalid="true"]')
  else document.querySelector(`[data-step="${first}"]`)?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
}

async function next() {
  if (!checkStep(step.value)) return showFirstError()
  await goTo(step.value + 1)
}

function allErrors() {
  const e: Record<string, string> = {}
  if (name.value.trim().length < 2) e.name = 'Enter your name.'
  if (!/^(?:\+?254|0)?[71]\d{8}$/.test(phone.value.replace(/[\s\-().]/g, ''))) e.phone = 'Enter a Kenyan mobile number, such as 0712 345 678.'
  if (!preferredDate.value || preferredDate.value < nairobiDate(0) || preferredDate.value > nairobiDate(30)) e.preferredDate = 'Choose a day within the next 30 days.'
  return e
}

async function submit() {
  formError.value = ''
  if (step.value < STEPS.length) return next()
  if (!checkStep()) return showFirstError()
  if (!online) {
    if (contact.hasWhatsapp) window.open(contact.whatsapp(whatsappText()), '_blank', 'noopener')
    else formError.value = 'Online booking is not open yet. Please call or visit us.'
    return
  }
  if (sending.value) return
  if (!navigator.onLine) { formError.value = sendFailure(null).message; return }
  sending.value = true
  try {
    done.value = await customerSession.submit('/api/repairs', payload())
    window.scrollTo({ top: 0, behavior: 'auto' })
  } catch (err: unknown) {
    const f = sendFailure(err)
    errors.value = f.fields
    formError.value = f.message
    if (Object.keys(errors.value).length) await showFirstError()
  } finally {
    sending.value = false
  }
}

const trackPath = computed(() => (done.value ? `/track/${done.value.token}/` : ''))
const trackUrl = computed(() => (import.meta.client && done.value ? new URL(`${useRuntimeConfig().app.baseURL}track/${done.value.token}/`, window.location.origin).toString() : ''))
const field = 'mt-1 block w-full rounded-[11px] border border-field bg-white px-4 py-3 text-night outline-none focus:border-deep focus:ring-2 focus:ring-soft/40 aria-[invalid=true]:border-red-600 aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-red-600'
const deviceText = computed(() => [DEVICE_TEXT[deviceType.value], [brand.value.trim(), model.value.trim()].filter(Boolean).join(' ')].filter(Boolean).join(', '))
const summaryRows = computed(() => [
  { label: 'Request', value: 'Repair booking' },
  { label: 'Device', value: deviceText.value },
  { label: 'Problem', value: PROBLEM_TEXT[problem.value] },
  { label: 'Bring it', value: `${dayText.value}, ${SLOT_TEXT[preferredSlot.value]}` }
])
const dayText = computed(() => preferredDate.value ? new Date(`${preferredDate.value}T12:00:00+03:00`).toLocaleDateString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Africa/Nairobi' }) : '')
const devices = [
  { value: 'phone', icon: 'phone' },
  { value: 'tablet', icon: 'phone' },
  { value: 'laptop', icon: 'ict' },
  { value: 'other', icon: 'wrench' }
] as const
</script>

<template>
  <LagoonPage eyebrow="Device repair" icon="wrench" service="ict">
    <template #intro>
      <h1>{{ done ? 'Repair booked' : 'Book a repair' }}</h1>
      <p v-if="!done">Tell us what’s wrong. We’ll check your device and send a quote for you to approve.</p>
    </template>
    <section class="lagoon-panel">
      <!-- Done -->
      <div v-if="done" class="text-center">
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-deep text-white"><Icon name="check" :size="34" /></span>
        <p class="mt-3 text-lg text-ink-soft">Your repair number is</p>
        <p class="mt-2"><span class="code-chip text-3xl sm:text-4xl">{{ done.reference }}</span></p>
        <BookingSummary :rows="summaryRows" next="Bring your device to the shop on that day with this number. We check it and send the quote to your tracking page. Nothing is repaired until you approve it." />
        <div class="mt-7 flex flex-col gap-3">
          <NuxtLink :to="trackPath" class="btn btn-primary !py-3.5 text-lg">Track your repair <Icon name="arrow" :size="20" /></NuxtLink>
          <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(`Hello ELLLATECH, I have just booked a repair. My repair number is ${done.reference}.`)" target="_blank" rel="noopener" class="btn btn-outline">
            <Icon name="whatsapp" :size="20" /> Send us your repair number
          </a>
        </div>
        <p class="mt-6 rounded-2xl bg-mist p-4 text-left text-sm text-ink-soft">
          Keep this link to follow your repair and answer the quote. Anyone with the link can see it and answer the quote, so share it only with people you trust:<br />
          <span class="break-all font-semibold text-night">{{ trackUrl }}</span>
        </p>
      </div>

      <!-- Form -->
      <template v-else>
        <div ref="formTop" class="scroll-mt-4"><StepProgress :steps="STEPS" :current="step" @go="goTo" /></div>

        <form class="mt-4 space-y-5" novalidate @submit.prevent="submit">
          <!-- Step 1: what needs repair (device and problem together), make and model optional -->
          <fieldset v-show="step === 1" data-step="1" class="booking-step">
            <legend class="sr-only">What needs repair</legend>
            <h2 class="text-xl">What needs repair?</h2>
            <div class="mt-4 grid grid-cols-2 gap-3">
              <label v-for="d in devices" :key="d.value" class="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 p-3 text-center has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-deep" :class="deviceType === d.value ? 'border-deep bg-mist' : 'border-line'">
                <input v-model="deviceType" type="radio" :value="d.value" class="sr-only" />
                <Icon v-if="deviceType === d.value" name="check" :size="26" class="text-deep" />
                <Icon v-else :name="d.icon" :size="26" class="text-deep" />
                <span class="font-semibold text-night">{{ DEVICE_TEXT[d.value] }}</span>
              </label>
            </div>
            <h3 class="mt-6 text-lg">What is wrong?</h3>
            <p class="text-sm text-ink-soft">Choose the closest match.</p>
            <div class="mt-3 grid gap-2 sm:grid-cols-2">
              <label v-for="(label, key) in PROBLEM_TEXT" :key="key" class="flex cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3" :class="problem === key ? 'border-deep bg-mist' : 'border-line'">
                <input v-model="problem" type="radio" :value="key" class="accent-[#1a5fc0]" />
                <span class="font-semibold text-night">{{ label }}</span>
              </label>
            </div>
            <details class="mt-4" :open="!!(brand || model)">
              <summary class="flex min-h-11 cursor-pointer items-center font-semibold text-deep">Add make and model (optional)</summary>
              <div class="mt-2 grid gap-3 sm:grid-cols-2">
                <label class="text-sm font-semibold text-ink-soft">Make
                  <input v-model="brand" type="text" maxlength="40" placeholder="Samsung, Tecno, HP" :class="field" />
                </label>
                <label class="text-sm font-semibold text-ink-soft">Model
                  <input v-model="model" type="text" maxlength="60" placeholder="Galaxy A14" :class="field" />
                </label>
              </div>
            </details>
            <p class="mt-4 flex gap-3 rounded-2xl bg-mist p-4 text-sm text-night">
              <Icon name="shield" :size="22" class="shrink-0 text-deep" />
              <span><strong>Never write your PIN, passcode or passwords here.</strong> If we need the device unlocked, we ask you to do it yourself in the shop. Back up your photos and files first if you can, and keep your SIM and memory card.</span>
            </p>
          </fieldset>

          <!-- Step 2: notes and the day -->
          <fieldset v-show="step === 2" data-step="2" class="booking-step">
            <legend class="sr-only">Notes, and when you will bring it</legend>
            <h2 class="text-xl">Notes and day</h2>
            <label class="mt-4 block text-sm font-semibold text-ink-soft">Tell us more <span class="font-normal">(optional, no PIN or passwords)</span>
              <textarea v-model="description" rows="3" maxlength="500" placeholder="When it started, what happens, anything you have tried" :class="field" />
            </label>
            <div class="mt-4 grid gap-3 sm:grid-cols-2">
              <label class="text-sm font-semibold text-ink-soft">Day you will bring it
                <input v-model="preferredDate" type="date" :min="nairobiDate(0)" :max="nairobiDate(30)" :class="field" :aria-invalid="!!errors.preferredDate" :aria-describedby="errors.preferredDate ? 'date-error' : undefined" />
                <span v-if="errors.preferredDate" id="date-error" class="mt-1 block font-semibold text-red-700">{{ errors.preferredDate }}</span>
              </label>
              <label class="text-sm font-semibold text-ink-soft">Time
                <select v-model="preferredSlot" :class="field">
                  <option v-for="(t, k) in SLOT_TEXT" :key="k" :value="k">{{ t }}</option>
                </select>
              </label>
            </div>
          </fieldset>

          <!-- Step 3: day and details, with a summary -->
          <fieldset v-show="step === 3" data-step="3" class="booking-step">
            <legend class="sr-only">Your details</legend>
            <h2 class="text-xl">Your details</h2>
            <div class="mt-4 grid gap-3 sm:grid-cols-2">
              <label class="text-sm font-semibold text-ink-soft">Name
                <input v-model="name" type="text" maxlength="80" autocomplete="name" :class="field" :aria-invalid="!!errors.name" :aria-describedby="errors.name ? 'name-error' : undefined" />
                <span v-if="errors.name" id="name-error" class="mt-1 block font-semibold text-red-700">{{ errors.name }}</span>
              </label>
              <label class="text-sm font-semibold text-ink-soft">Phone we can reach you on
                <input v-model="phone" type="tel" maxlength="20" autocomplete="tel" inputmode="tel" placeholder="0712 345 678" :class="field" :aria-invalid="!!errors.phone" :aria-describedby="errors.phone ? 'phone-error' : undefined" />
                <span v-if="errors.phone" id="phone-error" class="mt-1 block font-semibold text-red-700">{{ errors.phone }}</span>
              </label>
            </div>
            <!-- Left empty by people; bots fill it in. -->
            <label class="absolute -left-[9999px]" aria-hidden="true">Website <input v-model="website" type="text" tabindex="-1" autocomplete="off" /></label>

            <dl class="mt-6 divide-y divide-line rounded-2xl bg-grouped px-4 text-sm">
              <div class="flex items-start justify-between gap-4 py-3">
                <dt class="text-ink-soft">Device</dt>
                <dd class="text-right font-semibold text-night">{{ deviceText }}</dd>
                <button type="button" class="shrink-0 font-semibold text-deep underline" @click="goTo(1)">Change<span class="sr-only"> device</span></button>
              </div>
              <div class="flex items-start justify-between gap-4 py-3">
                <dt class="text-ink-soft">Problem</dt>
                <dd class="text-right font-semibold text-night">{{ PROBLEM_TEXT[problem] }}</dd>
                <button type="button" class="shrink-0 font-semibold text-deep underline" @click="goTo(1)">Change<span class="sr-only"> problem</span></button>
              </div>
              <div class="flex items-start justify-between gap-4 py-3">
                <dt class="text-ink-soft">Bring it</dt>
                <dd class="text-right font-semibold text-night">{{ dayText }}, {{ SLOT_TEXT[preferredSlot] }}</dd>
                <button type="button" class="shrink-0 font-semibold text-deep underline" @click="goTo(2)">Change<span class="sr-only"> day</span></button>
              </div>
            </dl>
          </fieldset>

          <div>
            <p v-if="formError" role="alert" class="mb-3 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">{{ formError }}</p>
            <div class="flex gap-3">
              <button v-if="step > 1" type="button" class="btn btn-outline !py-4" @click="goTo(step - 1)"><Icon name="arrow-left" :size="20" /> Back</button>
              <button type="submit" class="btn btn-primary flex-1 !py-4 text-lg" :disabled="sending">
                <template v-if="step < STEPS.length">Next <Icon name="arrow-right" :size="20" /></template>
                <template v-else-if="online">{{ sending ? 'Sending...' : formError && !Object.keys(errors).length ? 'Send again' : 'Book the repair' }}</template>
                <template v-else><Icon name="whatsapp" :size="22" /> Book on WhatsApp</template>
              </button>
            </div>
            <p class="mt-3 text-center text-sm text-ink-soft">You get a quote before any repair is done. We use your details only for this repair. See our <NuxtLink to="/privacy/" class="font-semibold text-deep underline">privacy notice</NuxtLink>.</p>
          </div>
        </form>
      </template>
    </section>
  </LagoonPage>
</template>
