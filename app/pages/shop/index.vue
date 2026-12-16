<script setup lang="ts">
const customerSession = useCustomer()
// The accessories shop: order online, collect at the shop, pay by M-Pesa prompt or at the counter.
// Needs the Node server (prices and stock live in the database). On GitHub Pages it invites people
// to ask on WhatsApp instead.
import { formatKes } from '~~/server/utils/pricing'
import { CATEGORY_TEXT } from '~/data/shop'

usePageSeo('Shop phone and computer accessories', 'Chargers, cables, earphones, covers, power banks and memory cards. Order online, pay with M-Pesa or at the counter, and collect at the ELLLATECH shop.')

const contact = useContact()
const online = useRuntimeConfig().public.bookingApi
const source = useState<string>('scan-source', () => '')
const cart = useCart()

interface Product { id: number; name: string; category: string; description: string; priceCents: number; available: number }
const products = ref<Product[]>([])
const mpesa = ref(false)
const state = ref<'loading' | 'ok' | 'error'>(online ? 'loading' : 'ok')
const category = ref('')

async function load() {
  try {
    const res = await $fetch<{ products: Product[]; mpesa: boolean }>('/api/shop/products')
    products.value = res.products
    mpesa.value = res.mpesa
    if (!mpesa.value) paymentMethod.value = 'shop'
    // Drop anything no longer on sale, and trim quantities to what is in stock.
    for (const l of [...cart.lines.value]) {
      const p = res.products.find(x => x.id === l.productId)
      cart.set(l.productId, p ? Math.min(l.quantity, p.available) : 0)
    }
    state.value = 'ok'
  } catch {
    state.value = 'error'
  }
}
onMounted(() => {
  if (online) load()
})

const categories = computed(() => Object.keys(CATEGORY_TEXT).filter(c => products.value.some(p => p.category === c)))
const groups = computed(() =>
  categories.value
    .filter(c => !category.value || c === category.value)
    .map(c => ({ key: c, ...CATEGORY_TEXT[c]!, items: products.value.filter(p => p.category === c) }))
)
const chosen = computed(() =>
  cart.lines.value.flatMap(l => {
    const p = products.value.find(x => x.id === l.productId)
    return p ? [{ ...p, quantity: l.quantity }] : []
  })
)
const count = computed(() => chosen.value.reduce((n, l) => n + l.quantity, 0))
const totalCents = computed(() => chosen.value.reduce((n, l) => n + l.priceCents * l.quantity, 0))

// Checkout
const name = useState('checkout-name', () => '')
const phone = useState('checkout-phone', () => '')
watch(() => customerSession.user.value, u => {
  name.value ||= u?.name ?? ''
  phone.value ||= u?.phone ?? ''
}, { immediate: true })
const paymentMethod = ref<'mpesa' | 'shop'>('mpesa')
const website = ref('') // honeypot
const sending = ref(false)
const errors = ref<Record<string, string>>({})
const formError = ref('')

function check() {
  const e: Record<string, string> = {}
  if (name.value.trim().length < 2) e.name = 'Enter your name.'
  if (!/^(?:\+?254|0)?[71]\d{8}$/.test(phone.value.replace(/[\s\-().]/g, ''))) e.phone = 'Enter a Kenyan mobile number, such as 0712 345 678.'
  errors.value = e
  return Object.keys(e).length === 0
}

async function placeOrder() {
  formError.value = ''
  if (!chosen.value.length) return
  if (!check()) {
    formError.value = 'Please check the highlighted fields.'
    return
  }
  if (useRuntimeConfig().public.bookingApi) {
    if (!customerSession.checked.value) await customerSession.load()
    if (!customerSession.user.value) return navigateTo({ path: '/account/', query: { next: '/shop/', why: 'book' } })
  }
  sending.value = true
  try {
    const res = await customerSession.submit<{ token: string }>('/api/shop/orders', {
      name: name.value.trim(),
      phone: phone.value.trim(),
      paymentMethod: paymentMethod.value,
      items: cart.lines.value,
      ...(source.value ? { source: source.value } : {}),
      ...(website.value ? { website: website.value } : {})
    })
    cart.clear()
    await navigateTo(`/track/${res.token}/`)
  } catch (err: unknown) {
    const data = (err as { data?: { data?: { message?: string; fields?: Record<string, string> } } }).data?.data
    errors.value = data?.fields ?? {}
    formError.value = data?.message ?? 'Something went wrong. Please try again, or message us on WhatsApp.'
    // Stock may have changed: reload and trim the order to what is left.
    if ((err as { statusCode?: number }).statusCode === 409) await load()
  } finally {
    sending.value = false
  }
}

const whatsappAsk = 'Hello ELLLATECH, which phone and computer accessories do you have in stock?'
const field = 'mt-1 block w-full rounded-xl border border-field bg-white px-4 py-3 text-night outline-none focus:border-deep focus:ring-2 focus:ring-soft/40'
const scrollToCheckout = () => document.getElementById('checkout')?.scrollIntoView({ behavior: 'auto' })

// The phone bar that jumps to the order hides while the order itself is on screen.
const checkoutVisible = ref(false)
let observer: IntersectionObserver | undefined
watch(state, async s => {
  if (s !== 'ok' || observer) return
  await nextTick()
  const el = document.getElementById('checkout')
  if (!el) return
  observer = new IntersectionObserver(([entry]) => { checkoutVisible.value = !!entry?.isIntersecting })
  observer.observe(el)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <LagoonPage width="wide" eyebrow="Accessories shop" service="ict">
    <template #intro>
      <h1>Phone &amp; computer accessories</h1>
      <p v-if="products.length">Order online and collect at the shop. Pay {{ mpesa ? 'by M-Pesa on your phone or ' : '' }}at the counter.</p>
      <p v-else>Find the right fit for your device.</p>
    </template>
    <!-- No server (GitHub Pages): ask on WhatsApp -->
    <section v-if="!online" class="lagoon-panel">
      <div class="space-y-3">
        <h2 class="text-2xl">Check availability at the counter</h2>
        <p class="mt-2 text-ink-soft">Ask us which accessories fit your phone or computer.</p>
        <ul class="mt-5 grid gap-2 sm:grid-cols-2">
          <li v-for="(c, k) in CATEGORY_TEXT" :key="k" class="flex items-center gap-3 rounded-2xl bg-grouped px-4 py-3 font-semibold text-night">
            <Icon name="bag" :size="20" class="text-deep" /> {{ c.label }}
          </li>
        </ul>
        <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(whatsappAsk)" target="_blank" rel="noopener" class="btn btn-primary mt-6"><Icon name="whatsapp" :size="20" /> Ask what is in stock</a>
        <NuxtLink v-else to="/services/ict/" class="btn btn-primary">Explore ICT services</NuxtLink>
      </div>
    </section>

    <section v-else class="lagoon-panel lagoon-stock">
      <div>
        <p v-if="state === 'loading'" class="py-8 text-center text-ink-soft" role="status">Checking what’s in stock…</p>
        <div v-else-if="state === 'error'" class="rounded-3xl bg-white p-6 text-center shadow-sm">
          <p class="font-semibold text-night">The shop did not load.</p>
          <button type="button" class="btn btn-outline mt-4" @click="state = 'loading'; load()">Try again</button>
        </div>
        <div v-else-if="!products.length" class="space-y-4">
          <h2>Check what’s in stock</h2>
          <p class="text-ink-soft">No accessories are listed online today. Tell us what you need and your device’s make and model. We’ll check what fits.</p>
          <div class="stock-tip"><Icon name="bag" :size="26" /><span>At the counter, you can show us the device itself.</span></div>
          <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(whatsappAsk)" target="_blank" rel="noopener" class="btn btn-primary mt-4"><Icon name="whatsapp" :size="20" /> Ask what is in stock</a>
          <NuxtLink v-else-if="contact.hasAny" class="btn btn-primary" to="/contact/">Contact the shop <Icon name="arrow-right" :size="18" /></NuxtLink>
          <NuxtLink v-else to="/services/ict/accessories/" class="btn btn-primary">Accessory guide <Icon name="arrow-right" :size="18" /></NuxtLink>
          <NuxtLink no-prefetch class="lagoon-alt" to="/book/repair/">Book a device repair</NuxtLink>
        </div>

        <template v-else>
          <div class="flex flex-wrap gap-2" role="group" aria-label="Show">
            <button type="button" class="max-w-full rounded-full px-4 py-2 text-sm font-semibold" :class="category === '' ? 'bg-night text-white' : 'bg-white text-night ring-1 ring-line'" :aria-pressed="category === ''" @click="category = ''">All</button>
            <button v-for="c in categories" :key="c" type="button" class="max-w-full rounded-full px-4 py-2 text-sm font-semibold" :class="category === c ? 'bg-night text-white' : 'bg-white text-night ring-1 ring-line'" :aria-pressed="category === c" @click="category = c">
              {{ CATEGORY_TEXT[c]!.label }}
            </button>
          </div>

          <div v-for="g in groups" :key="g.key" class="mt-6">
            <h2 class="text-xl">{{ g.label }}</h2>
            <ul class="mt-3 overflow-hidden rounded-3xl bg-white ring-1 ring-line">
              <li v-for="(p, i) in g.items" :key="p.id" class="flex flex-wrap items-center gap-4 px-4 py-4 sm:px-5" :class="i > 0 ? 'border-t border-line' : ''">
                <div class="min-w-0 flex-[1_1_9em]">
                  <p class="font-bold leading-tight text-night">{{ p.name }}</p>
                  <p v-if="p.description" class="mt-0.5 text-sm text-ink-soft">{{ p.description }}</p>
                  <p class="mt-1 font-bold text-night">{{ formatKes(p.priceCents) }}
                    <span v-if="p.available === 0" class="ml-2 text-sm font-semibold text-ink-soft">Sold out</span>
                    <span v-else-if="p.available <= 3" class="ml-2 text-sm font-semibold text-ink-soft">Only {{ p.available }} left</span>
                  </p>
                </div>
                <button v-if="cart.quantity(p.id) === 0" type="button" class="btn btn-outline !min-h-11 shrink-0 !px-4 !py-2" :disabled="p.available === 0" :aria-label="`Add ${p.name}`" @click="cart.set(p.id, 1)">
                  <Icon name="plus" :size="18" /> Add
                </button>
                <div v-else class="flex shrink-0 items-center rounded-full bg-grouped ring-1 ring-line">
                  <button type="button" class="flex h-11 w-11 items-center justify-center rounded-full text-xl font-bold text-deep active:bg-mist" :aria-label="`One fewer ${p.name}`" @click="cart.set(p.id, cart.quantity(p.id) - 1)">−</button>
                  <span class="w-7 text-center font-bold text-night" aria-live="polite">{{ cart.quantity(p.id) }}</span>
                  <button type="button" class="flex h-11 w-11 items-center justify-center rounded-full text-xl font-bold text-deep active:bg-mist disabled:opacity-40" :disabled="cart.quantity(p.id) >= p.available" :aria-label="`One more ${p.name}`" @click="cart.set(p.id, cart.quantity(p.id) + 1)">+</button>
                </div>
              </li>
            </ul>
          </div>
        </template>
      </div>

      <!-- Checkout -->
      <aside v-show="products.length" id="checkout" class="mt-6 scroll-mt-6">
        <div class="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-line sm:p-6">
          <h2 class="text-xl">Your order</h2>
          <p v-if="!chosen.length" class="mt-2 text-ink-soft">Nothing yet. Press Add next to what you want.</p>
          <template v-else>
            <ul class="mt-3 space-y-2">
              <li v-for="l in chosen" :key="l.id" class="flex justify-between gap-3 text-night">
                <span>{{ l.quantity }} × {{ l.name }}</span><span class="shrink-0 font-semibold">{{ formatKes(l.priceCents * l.quantity) }}</span>
              </li>
            </ul>
            <p class="mt-3 flex justify-between border-t border-line pt-3 text-lg font-semibold text-night"><span>Total</span><span>{{ formatKes(totalCents) }}</span></p>

            <form class="mt-5 space-y-4" novalidate @submit.prevent="placeOrder">
              <label class="block text-sm font-semibold text-ink-soft">Name
                <input v-model="name" type="text" maxlength="80" autocomplete="name" :class="field" />
                <span v-if="errors.name" class="mt-1 block font-semibold text-red-700">{{ errors.name }}</span>
              </label>
              <label class="block text-sm font-semibold text-ink-soft">{{ paymentMethod === 'mpesa' ? 'M-Pesa number' : 'Phone number' }}
                <input v-model="phone" type="tel" maxlength="20" autocomplete="tel" inputmode="tel" placeholder="0712 345 678" :class="field" />
                <span v-if="errors.phone" class="mt-1 block font-semibold text-red-700">{{ errors.phone }}</span>
              </label>

              <fieldset>
                <legend class="text-sm font-semibold text-ink-soft">How you pay</legend>
                <div class="mt-2 space-y-2">
                  <label v-if="mpesa" class="flex cursor-pointer gap-3 rounded-2xl border-2 p-3" :class="paymentMethod === 'mpesa' ? 'border-deep bg-mist' : 'border-line'">
                    <input v-model="paymentMethod" type="radio" value="mpesa" class="mt-1 accent-[#1a5fc0]" />
                    <span><span class="block font-bold text-night">M-Pesa now</span><span class="block text-sm text-ink-soft">A prompt comes to your phone. Enter your PIN there.</span></span>
                  </label>
                  <label class="flex cursor-pointer gap-3 rounded-2xl border-2 p-3" :class="paymentMethod === 'shop' ? 'border-deep bg-mist' : 'border-line'">
                    <input v-model="paymentMethod" type="radio" value="shop" class="mt-1 accent-[#1a5fc0]" />
                    <span><span class="block font-bold text-night">Pay when I collect</span><span class="block text-sm text-ink-soft">Cash or M-Pesa at the counter. We hold it for 3 days.</span></span>
                  </label>
                </div>
              </fieldset>

              <!-- Left empty by people; bots fill it in. -->
              <input v-model="website" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="absolute left-[-9999px] h-px w-px opacity-0" />

              <p v-if="formError" role="alert" class="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">{{ formError }}</p>
              <button type="submit" class="btn btn-primary w-full !py-3.5 text-lg" :disabled="sending">
                {{ sending ? 'Sending...' : paymentMethod === 'mpesa' ? `Pay ${formatKes(totalCents)} with M-Pesa` : 'Place order' }}
              </button>
              <p class="flex gap-2 text-sm text-ink-soft"><Icon name="shield" :size="18" class="shrink-0 text-deep" /> We never ask for your M-Pesa PIN. Type it only on your phone's own M-Pesa prompt.</p>
            </form>
          </template>
        </div>
      </aside>
    </section>

    <!-- Jump to checkout while it is outside the viewport. -->
    <div v-if="online && count > 0 && !checkoutVisible" class="lagoon-jump">
      <button type="button" class="btn btn-primary w-full !py-3.5 shadow-lg shadow-night/20" @click="scrollToCheckout">
        View order · {{ count }} {{ count === 1 ? 'item' : 'items' }} · {{ formatKes(totalCents) }}
      </button>
    </div>
  </LagoonPage>
</template>
