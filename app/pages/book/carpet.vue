<script setup lang="ts">
definePageMeta({ middleware: 'account' })
const customerSession = useCustomer()
// Carpet wash booking. On the Node server it saves the booking and gives a reference and a private
// tracking link. On GitHub Pages (no server) it sends the same details by WhatsApp instead.
import { estimateCents, formatKes, totalSqft, type CarpetRates } from '~~/server/utils/pricing'
import { SLOT_TEXT } from '~/data/booking'

const cfg = useRuntimeConfig().public
const contact = useContact()
const source = useState<string>('scan-source', () => '')
const online = cfg.bookingApi

usePageSeo('Book a carpet wash', 'Book a carpet wash with ELLLATECH: enter your carpet sizes, see the estimated price, and choose collection or drop-off.')

interface Carpet { length: number | null; width: number | null; label: string }
const carpets = ref<Carpet[]>([{ length: null, width: null, label: '' }])
const handover = ref<'pickup' | 'dropoff'>(useRoute().query.handover === 'dropoff' ? 'dropoff' : 'pickup')
const location = ref('')
// Already chosen on the previous screen: show the choice, with a way to change it, instead of asking again.
const askHandover = ref(!useRoute().query.handover)
const nairobiDate = (offsetDays = 0) => new Date(Date.now() + 3 * 3600_000 + offsetDays * 86400_000).toISOString().slice(0, 10)
const preferredDate = ref(nairobiDate(1))
const preferredSlot = ref<'morning' | 'afternoon' | 'evening'>('morning')
const name = ref(customerSession.user.value?.name ?? '')
const phone = ref(customerSession.user.value?.phone ?? '')
const notes = ref('')
const website = ref('') // honeypot

const rates = ref<CarpetRates | null>(null)
onMounted(async () => {
  if (!online) return
  try {
    rates.value = await $fetch<CarpetRates>('/api/carpet/pricing')
  } catch {
    rates.value = null
  }
})

const sized = computed(() =>
  carpets.value
    .filter(c => c.length && c.width && c.length >= 0.5 && c.width >= 0.5 && c.length <= 40 && c.width <= 40)
    .map(c => ({ lengthDft: Math.round(c.length! * 10), widthDft: Math.round(c.width! * 10) }))
)
const estimate = computed(() => (rates.value && sized.value.length === carpets.value.length ? estimateCents(sized.value, rates.value, handover.value) : null))
const area = computed(() => totalSqft(sized.value))

function addCarpet() {
  if (carpets.value.length < 10) carpets.value.push({ length: null, width: null, label: '' })
}
function removeCarpet(i: number) {
  carpets.value.splice(i, 1)
}

const sending = ref(false)
const errors = ref<Record<string, string>>({})
const formError = ref('')
const done = ref<{ reference: string; token: string; estimateCents: number | null } | null>(null)

function payload() {
  return {
    name: name.value.trim(),
    phone: phone.value.trim(),
    handover: handover.value,
    location: location.value.trim(),
    preferredDate: preferredDate.value,
    preferredSlot: preferredSlot.value,
    items: carpets.value.map(c => ({ length: Number(c.length), width: Number(c.width), ...(c.label.trim() ? { label: c.label.trim() } : {}) })),
    ...(notes.value.trim() ? { notes: notes.value.trim() } : {}),
    ...(source.value ? { source: source.value } : {}),
    ...(website.value ? { website: website.value } : {})
  }
}

function whatsappText() {
  const p = payload()
  const lines = [
    'Hello ELLLATECH, I would like to book a carpet wash.',
    '',
    ...p.items.map((c, i) => `Carpet ${i + 1}: ${c.length} x ${c.width} ft${c.label ? ` (${c.label})` : ''}`),
    `${p.handover === 'pickup' ? `Please collect from: ${p.location}` : 'I will drop them off.'}`,
    `Preferred day: ${p.preferredDate}, ${SLOT_TEXT[p.preferredSlot]}`,
    `Name: ${p.name}`,
    `Phone: ${p.phone}`,
    ...(p.notes ? [`Notes: ${p.notes}`] : [])
  ]
  return lines.join('\n')
}

// The form is in three steps; each checks only its own fields before moving on.
const STEPS = ['Your carpets', 'Collection and day', 'Your details']
const step = ref(1)
const STEP_OF = (key: string) => (key.startsWith('items.') ? 1 : key === 'location' || key === 'preferredDate' ? 2 : 3)
const formTop = ref<HTMLElement | null>(null)

/** Moves to a step and puts the reader at the top of it, focus on its first field. */
async function goTo(n: number, focusSelector = 'input, select, textarea') {
  step.value = n
  formError.value = ''
  await nextTick()
  formTop.value?.scrollIntoView({ behavior: 'auto', block: 'start' })
  document.querySelector(`[data-step="${n}"]`)?.querySelector<HTMLElement>(focusSelector)?.focus({ preventScroll: true })
}

/** Checks the fields of one step (or all), keeping the errors of the other steps as they were. */
function checkStep(only?: number) {
  const all = allErrors()
  const mine = Object.fromEntries(Object.entries(all).filter(([k]) => only === undefined || STEP_OF(k) === only))
  const others = Object.fromEntries(Object.entries(errors.value).filter(([k]) => only !== undefined && STEP_OF(k) !== only))
  errors.value = { ...others, ...mine }
  return Object.keys(mine).length === 0
}

async function next() {
  if (!checkStep(step.value)) {
    formError.value = 'Please check the highlighted fields.'
    await nextTick()
    document.querySelector(`[data-step="${step.value}"]`)?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }
  await goTo(step.value + 1)
}

function allErrors() {
  const e: Record<string, string> = {}
  carpets.value.forEach((c, i) => {
    if (!c.length || !c.width || c.length < 0.5 || c.width < 0.5 || c.length > 40 || c.width > 40) e[`items.${i}`] = 'Enter both sizes in feet, between 0.5 and 40.'
  })
  if (handover.value === 'pickup' && location.value.trim().length < 2) e.location = 'Tell us where to collect the carpets.'
  if (name.value.trim().length < 2) e.name = 'Enter your name.'
  if (!/^(?:\+?254|0)?[71]\d{8}$/.test(phone.value.replace(/[\s\-().]/g, ''))) e.phone = 'Enter a Kenyan mobile number, such as 0712 345 678.'
  if (!preferredDate.value || preferredDate.value < nairobiDate(0) || preferredDate.value > nairobiDate(30)) e.preferredDate = 'Choose a day within the next 30 days.'
  return e
}

/** Sends the reader to the first step with a problem, focused on the field. */
async function showFirstError() {
  const first = Object.keys(errors.value).map(STEP_OF).sort()[0]
  if (first === undefined) return
  formError.value = 'Please check the highlighted fields.'
  await nextTick()
  if (first !== step.value) await goTo(first, '[aria-invalid="true"]')
  else document.querySelector(`[data-step="${first}"]`)?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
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
  sending.value = true
  try {
    done.value = await customerSession.api('/api/bookings', { method: 'POST', body: payload() })
    window.scrollTo({ top: 0, behavior: 'auto' })
  } catch (err: unknown) {
    const data = (err as { data?: { data?: { message?: string; fields?: Record<string, string> } } }).data?.data
    errors.value = data?.fields ?? {}
    formError.value = data?.message ?? 'Something went wrong. Please try again, or message us on WhatsApp.'
    if (Object.keys(errors.value).length) await showFirstError()
  } finally {
    sending.value = false
  }
}

const trackPath = computed(() => (done.value ? `/track/${done.value.token}/` : ''))
const trackUrl = computed(() => (import.meta.client && done.value ? new URL(`${useRuntimeConfig().app.baseURL}track/${done.value.token}/`, window.location.origin).toString() : ''))
const field = 'mt-1 block w-full rounded-[11px] border border-field bg-white px-4 py-3 text-night outline-none focus:border-deep focus:ring-2 focus:ring-soft/40 aria-[invalid=true]:border-red-600 aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-red-600'
const dayText = computed(() => preferredDate.value ? new Date(`${preferredDate.value}T12:00:00+03:00`).toLocaleDateString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Africa/Nairobi' }) : '')
</script>

<template>
  <LagoonPage eyebrow="Automatic carpet washing" icon="carpet">
    <template #intro>
      <h1>{{ done ? 'Booking received' : 'Book a carpet wash' }}</h1>
      <p v-if="!done">Enter the size of each carpet, then choose a day for {{ handover === 'pickup' ? 'pick-up' : 'drop-off' }}.</p>
    </template>
    <section class="lagoon-panel">
      <!-- Done -->
      <div v-if="done" class="text-center">
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-deep text-white"><Icon name="check" :size="34" /></span>
        <p class="mt-3 text-lg text-ink-soft">Your booking number is</p>
        <p class="mt-2"><span class="code-chip text-3xl sm:text-4xl">{{ done.reference }}</span></p>
        <p v-if="done.estimateCents !== null" class="mt-4 text-lg">Estimated price: <strong>{{ formatKes(done.estimateCents) }}</strong></p>
        <p class="mt-2 text-sm text-ink-soft">We measure the carpets when we receive them and confirm the final price before washing.</p>
        <p class="mt-6 text-ink-soft">We will call or message you soon to confirm the day and time.</p>
        <div class="mt-7 flex flex-col gap-3">
          <NuxtLink :to="trackPath" class="btn btn-primary !py-3.5 text-lg">Track your booking <Icon name="arrow" :size="20" /></NuxtLink>
          <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(`Hello ELLLATECH, I have just booked a carpet wash. My booking number is ${done.reference}.`)" target="_blank" rel="noopener" class="btn btn-outline">
            <Icon name="whatsapp" :size="20" /> Send us your booking number
          </a>
        </div>
        <p class="mt-6 rounded-2xl bg-mist p-4 text-left text-sm text-ink-soft">
          Keep this link to check on your booking. Anyone with the link can see its progress, so share it only with people you trust:<br />
          <span class="break-all font-semibold text-night">{{ trackUrl }}</span>
        </p>
      </div>

      <!-- Form -->
      <template v-else>
        <div ref="formTop" class="scroll-mt-4"><StepProgress :steps="STEPS" :current="step" @go="goTo" /></div>

        <form class="mt-4 space-y-5" novalidate @submit.prevent="submit">
          <!-- Step 1: carpets -->
          <fieldset v-show="step === 1" data-step="1" class="booking-step">
            <legend class="sr-only">Your carpets</legend>
            <h2 class="text-xl">Your carpets</h2>
            <p class="mt-1 text-sm text-ink-soft">Length and width in feet. A rough size is fine: we measure when we receive them.</p>
            <div v-for="(c, i) in carpets" :key="i" class="mt-4 rounded-2xl border p-4" :class="errors[`items.${i}`] ? 'border-red-600' : 'border-line'">
              <div class="flex items-center justify-between">
                <span class="font-semibold text-night">Carpet {{ i + 1 }}</span>
                <button v-if="carpets.length > 1" type="button" class="text-sm font-semibold text-deep underline" @click="removeCarpet(i)">Remove</button>
              </div>
              <div class="mt-2 grid grid-cols-2 gap-3">
                <label class="text-sm font-semibold text-ink-soft">Length (ft)
                  <input v-model.number="c.length" type="number" inputmode="decimal" min="0.5" max="40" step="0.5" :class="field" :aria-invalid="!!errors[`items.${i}`] && !(c.length && c.length >= 0.5 && c.length <= 40)" :aria-describedby="errors[`items.${i}`] ? `carpet-error-${i}` : undefined" required />
                </label>
                <label class="text-sm font-semibold text-ink-soft">Width (ft)
                  <input v-model.number="c.width" type="number" inputmode="decimal" min="0.5" max="40" step="0.5" :class="field" :aria-invalid="!!errors[`items.${i}`] && !(c.width && c.width >= 0.5 && c.width <= 40)" :aria-describedby="errors[`items.${i}`] ? `carpet-error-${i}` : undefined" required />
                </label>
              </div>
              <label class="mt-3 block text-sm font-semibold text-ink-soft">Which room or what kind? <span class="font-normal">(optional)</span>
                <input v-model="c.label" type="text" maxlength="40" placeholder="Living room, shaggy" :class="field" />
              </label>
              <p v-if="errors[`items.${i}`]" :id="`carpet-error-${i}`" class="mt-2 text-sm font-semibold text-red-700">{{ errors[`items.${i}`] }}</p>
            </div>
            <button v-if="carpets.length < 10" type="button" class="mt-4 inline-flex items-center gap-2 font-semibold text-deep" @click="addCarpet"><Icon name="plus" :size="18" /> Add another carpet</button>
          </fieldset>

          <!-- Step 2: collection and day -->
          <fieldset v-show="step === 2" data-step="2" class="booking-step">
            <legend class="sr-only">Collection or drop-off, and the day</legend>
            <h2 class="text-xl">Collection and day</h2>
            <p v-if="!askHandover" class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-mist px-4 py-2 font-semibold text-night">
              {{ handover === 'pickup' ? 'We collect from your house' : 'You drop them off at our shop' }}
              <button type="button" class="font-semibold text-deep underline" @click="askHandover = true">Change</button>
            </p>
            <div v-else class="mt-4 grid gap-3 sm:grid-cols-2">
              <label class="flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4" :class="handover === 'pickup' ? 'border-deep bg-mist' : 'border-line'">
                <input v-model="handover" type="radio" value="pickup" class="mt-1 accent-[#1a5fc0]" />
                <span><span class="block font-semibold text-night">Collect from my house</span><span class="text-sm text-ink-soft">We pick up and bring them back<template v-if="rates?.pickupFeeCents"> ({{ formatKes(rates.pickupFeeCents) }})</template>.</span></span>
              </label>
              <label class="flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4" :class="handover === 'dropoff' ? 'border-deep bg-mist' : 'border-line'">
                <input v-model="handover" type="radio" value="dropoff" class="mt-1 accent-[#1a5fc0]" />
                <span><span class="block font-semibold text-night">I will drop them off</span><span class="text-sm text-ink-soft">Bring them to our shop.</span></span>
              </label>
            </div>
            <label v-if="handover === 'pickup'" class="mt-4 block text-sm font-semibold text-ink-soft">House, block or building
              <input v-model="location" type="text" maxlength="160" autocomplete="street-address" :placeholder="contact.estate ? `In ${contact.estate}` : 'Block C, house 12'" :class="field" :aria-invalid="!!errors.location" :aria-describedby="errors.location ? 'location-error' : undefined" />
              <span v-if="errors.location" id="location-error" class="mt-1 block font-semibold text-red-700">{{ errors.location }}</span>
            </label>
            <div class="mt-4 grid gap-3 sm:grid-cols-2">
              <label class="text-sm font-semibold text-ink-soft">Preferred day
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

          <!-- Step 3: details, with a summary of the booking -->
          <fieldset v-show="step === 3" data-step="3" class="booking-step">
            <legend class="sr-only">Your details</legend>
            <h2 class="text-xl">Your details</h2>
            <div class="mt-4 grid gap-3 sm:grid-cols-2">
              <label class="text-sm font-semibold text-ink-soft">Name
                <input v-model="name" type="text" maxlength="80" autocomplete="name" :class="field" :aria-invalid="!!errors.name" :aria-describedby="errors.name ? 'name-error' : undefined" />
                <span v-if="errors.name" id="name-error" class="mt-1 block font-semibold text-red-700">{{ errors.name }}</span>
              </label>
              <label class="text-sm font-semibold text-ink-soft">Phone (M-Pesa or WhatsApp)
                <input v-model="phone" type="tel" maxlength="20" autocomplete="tel" inputmode="tel" placeholder="0712 345 678" :class="field" :aria-invalid="!!errors.phone" :aria-describedby="errors.phone ? 'phone-error' : undefined" />
                <span v-if="errors.phone" id="phone-error" class="mt-1 block font-semibold text-red-700">{{ errors.phone }}</span>
              </label>
            </div>
            <label class="mt-3 block text-sm font-semibold text-ink-soft">Anything we should know? <span class="font-normal">(optional)</span>
              <textarea v-model="notes" rows="3" maxlength="500" placeholder="Stains, gate code, best time to call" :class="field" />
            </label>
            <!-- Left empty by people; bots fill it in. -->
            <label class="absolute -left-[9999px]" aria-hidden="true">Website <input v-model="website" type="text" tabindex="-1" autocomplete="off" /></label>

            <dl class="mt-6 divide-y divide-line rounded-2xl bg-grouped px-4 text-sm">
              <div class="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3">
                <dt class="shrink-0 text-ink-soft">Carpets</dt>
                <dd class="flex-[1_1_8em] text-right font-semibold text-night">{{ carpets.map(c => `${c.length ?? '?'} x ${c.width ?? '?'} ft`).join(', ') }}</dd>
                <button type="button" class="shrink-0 font-semibold text-deep underline" @click="goTo(1)">Change<span class="sr-only"> carpets</span></button>
              </div>
              <div class="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3">
                <dt class="shrink-0 text-ink-soft">{{ handover === 'pickup' ? 'Collect' : 'Drop off' }}</dt>
                <dd class="flex-[1_1_8em] text-right font-semibold text-night">{{ dayText }}, {{ SLOT_TEXT[preferredSlot] }}<template v-if="handover === 'pickup' && location.trim()"><br />{{ location.trim() }}</template></dd>
                <button type="button" class="shrink-0 font-semibold text-deep underline" @click="goTo(2)">Change<span class="sr-only"> collection and day</span></button>
              </div>
            </dl>
          </fieldset>

          <!-- Estimate and send -->
          <div class="lagoon-checkout sticky bottom-2 z-10 bg-night text-white">
            <div class="flex items-center justify-between gap-3">
              <div class="min-w-0">
                <p class="text-lavender">Estimated price<template v-if="area"> · {{ area.toLocaleString('en-KE') }} sq ft</template></p>
                <p class="text-base font-semibold leading-tight min-[400px]:text-lg sm:text-3xl">
                  <template v-if="estimate !== null">{{ formatKes(estimate) }}</template>
                  <template v-else-if="online && rates && rates.rateCentsPerSqft === null">To be confirmed</template>
                  <template v-else-if="!online">To be confirmed</template>
                  <template v-else>Enter the sizes</template>
                </p>
              </div>
              <div class="flex shrink-0 items-center gap-2">
                <button v-if="step > 1" type="button" class="grid h-11 w-11 place-items-center rounded-full border border-white/40 text-white hover:bg-white/10" aria-label="Back to the previous step" @click="goTo(step - 1)"><Icon name="arrow-left" :size="20" /></button>
                <button type="submit" class="btn bg-sun text-night hover:bg-[#ffa73d] disabled:opacity-60 sm:!py-3.5 sm:text-lg" :disabled="sending">
                  <template v-if="step < STEPS.length">Next <Icon name="arrow-right" :size="18" /></template>
                  <template v-else-if="online">{{ sending ? 'Sending...' : 'Book now' }}</template>
                  <template v-else><Icon name="whatsapp" :size="22" /> Book on WhatsApp</template>
                </button>
              </div>
            </div>
            <p v-if="formError" role="alert" class="mt-2 rounded-xl bg-white/10 px-3 py-1.5 text-sm font-semibold">{{ formError }}</p>
          </div>
          <p class="text-center text-sm text-ink-soft">We use your details only for this booking. See our <NuxtLink to="/privacy/" class="font-semibold text-deep underline">privacy notice</NuxtLink>.</p>
        </form>
      </template>
    </section>
  </LagoonPage>
</template>
