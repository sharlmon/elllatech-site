<script setup lang="ts">
// Carpet wash prices. Everyone on staff can see them; only admins can change them.
import { formatKes } from '~~/server/utils/pricing'

useSeoMeta({ title: 'Prices | ELLLATECH staff', robots: 'noindex, nofollow' })
const user = await requireStaffPage()
const { api } = useStaff()

interface Rates { rateCentsPerSqft: number | null; minChargeCents: number; pickupFeeCents: number }
const rate = ref<number | null>(null)
const minCharge = ref<number>(0)
const pickupFee = ref<number>(0)
const message = ref('')
const error = ref('')
const saving = ref(false)
const isAdmin = computed(() => user.value?.role === 'admin')

function fill(r: Rates) {
  rate.value = r.rateCentsPerSqft !== null ? r.rateCentsPerSqft / 100 : null
  minCharge.value = r.minChargeCents / 100
  pickupFee.value = r.pickupFeeCents / 100
}
onMounted(async () => {
  if (!user.value) return
  try {
    fill(await api<Rates>('/api/staff/settings'))
  } catch (err) {
    error.value = errorMessage(err)
  }
})

const toCents = (kes: number | null) => (kes === null || !Number.isFinite(kes) ? null : Math.round(kes * 100))

async function save() {
  message.value = ''
  error.value = ''
  const body = { rateCentsPerSqft: toCents(rate.value) || null, minChargeCents: toCents(minCharge.value) ?? 0, pickupFeeCents: toCents(pickupFee.value) ?? 0 }
  saving.value = true
  try {
    fill(await api<Rates>('/api/staff/settings', { method: 'PUT', body }))
    message.value = 'Saved. New bookings use these prices.'
  } catch (err) {
    error.value = errorMessage(err, 'Could not save. Check the amounts and try again.')
  } finally {
    saving.value = false
  }
}
const example = computed(() => (rate.value ? formatKes(Math.max(Math.round(rate.value * 100) * 40, toCents(minCharge.value) ?? 0)) : ''))
const field = 'mt-1 block w-full rounded-xl border border-field bg-white px-3 py-2.5 text-night outline-none focus:border-deep focus:ring-2 focus:ring-soft/40 disabled:bg-mist'
</script>

<template>
  <section v-if="user" class="wrap max-w-lg py-8">
    <h1 class="text-3xl">Carpet wash prices</h1>
    <p class="mt-2 text-ink-soft">The booking form uses these to show an estimate. Existing bookings keep the estimate they were given.</p>
    <p v-if="!isAdmin" class="mt-3 rounded-xl bg-mist px-4 py-3 text-sm">Only an admin can change prices.</p>
    <form class="mt-6 space-y-4 rounded-2xl border border-line bg-white p-5" @submit.prevent="save">
      <label class="block text-sm font-semibold text-ink-soft">Price per square foot (KES)
        <input v-model.number="rate" type="number" min="0" step="0.5" inputmode="decimal" :disabled="!isAdmin" :class="field" />
        <span class="mt-1 block font-normal">Leave empty to hide estimates. <template v-if="example">Example: a 5 x 8 ft carpet costs {{ example }}.</template></span>
      </label>
      <label class="block text-sm font-semibold text-ink-soft">Minimum charge (KES)
        <input v-model.number="minCharge" type="number" min="0" step="1" inputmode="numeric" :disabled="!isAdmin" :class="field" />
      </label>
      <label class="block text-sm font-semibold text-ink-soft">Collection and return fee (KES)
        <input v-model.number="pickupFee" type="number" min="0" step="1" inputmode="numeric" :disabled="!isAdmin" :class="field" />
      </label>
      <p v-if="message" class="font-semibold text-green-800">{{ message }}</p>
      <p v-if="error" role="alert" class="font-semibold text-red-700">{{ error }}</p>
      <button v-if="isAdmin" type="submit" class="btn btn-primary w-full" :disabled="saving">{{ saving ? 'Saving...' : 'Save prices' }}</button>
    </form>
  </section>
</template>
