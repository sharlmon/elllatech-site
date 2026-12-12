<script setup lang="ts">
// Staff: what the shop sells. Anyone can record stock arriving; admins add products, change prices
// and details, hide products and correct counts.
import { formatKes } from '~~/server/utils/pricing'
import { CATEGORY_TEXT } from '~/data/shop'

useSeoMeta({ title: 'Products | ELLLATECH staff', robots: 'noindex, nofollow' })
const user = await requireStaffPage()
const { api } = useStaff()
const isAdmin = computed(() => user.value?.role === 'admin')

interface Product { id: number; name: string; category: string; description: string; priceCents: number; stock: number; active: boolean }
const products = ref<Product[]>([])
const error = ref('')
const notice = ref('')
const saving = ref(false)

async function load() {
  try {
    products.value = (await api<{ products: Product[] }>('/api/staff/products')).products
  } catch (err) {
    error.value = errorMessage(err)
  }
}
onMounted(() => {
  if (user.value) load()
})

async function run(fn: () => Promise<unknown>, done: string) {
  saving.value = true
  error.value = ''
  notice.value = ''
  try {
    await fn()
    await load()
    notice.value = done
    return true
  } catch (err) {
    error.value = errorMessage(err, 'Could not save. Please try again.')
    return false
  } finally {
    saving.value = false
  }
}

// Stock arriving
const restockQty = ref<Record<number, number | null>>({})
function restock(p: Product) {
  const n = restockQty.value[p.id]
  if (!n || n < 1 || !Number.isInteger(n)) return (error.value = 'Enter how many arrived.')
  run(() => api(`/api/staff/products/${p.id}`, { method: 'PATCH', body: { stock: { change: n, reason: 'restock' } } }), `${n} added to ${p.name}.`).then(ok => {
    if (ok) restockQty.value[p.id] = null
  })
}

// Add or edit (admins)
const editing = ref<number | 'new' | null>(null)
const form = reactive({ name: '', category: 'chargers', description: '', priceKes: null as number | null, stock: null as number | null, countTo: null as number | null, active: true })
function startNew() {
  Object.assign(form, { name: '', category: 'chargers', description: '', priceKes: null, stock: 0, countTo: null, active: true })
  editing.value = 'new'
}
function startEdit(p: Product) {
  Object.assign(form, { name: p.name, category: p.category, description: p.description, priceKes: p.priceCents / 100, stock: null, countTo: p.stock, active: p.active })
  editing.value = p.id
}
function submit() {
  if (!form.priceKes || form.priceKes < 1 || !Number.isInteger(form.priceKes)) return (error.value = 'Enter the price in whole shillings.')
  const details = { name: form.name.trim(), category: form.category, description: form.description.trim(), priceCents: form.priceKes * 100, active: form.active }
  if (editing.value === 'new') {
    run(() => api('/api/staff/products', { method: 'POST', body: { ...details, stock: form.stock ?? 0 } }), 'Product added.').then(ok => ok && (editing.value = null))
    return
  }
  const current = products.value.find(p => p.id === editing.value)
  if (!current) return
  const diff = form.countTo !== null && Number.isInteger(form.countTo) && form.countTo >= 0 ? form.countTo - current.stock : 0
  const body = diff ? { ...details, stock: { change: diff, reason: 'adjust', note: 'Count corrected' } } : details
  run(() => api(`/api/staff/products/${current.id}`, { method: 'PATCH', body }), 'Product saved.').then(ok => ok && (editing.value = null))
}

const field = 'mt-1 block w-full rounded-xl border border-field bg-white px-3 py-2.5 text-night'
</script>

<template>
  <section v-if="user" class="wrap max-w-4xl py-6 sm:py-8">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-3xl">Products</h1>
      <button v-if="isAdmin && editing === null" type="button" class="btn btn-primary" @click="startNew"><Icon name="plus" :size="18" /> Add a product</button>
    </div>
    <p v-if="error" role="alert" class="mt-4 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">{{ error }}</p>
    <p v-if="notice" role="status" class="mt-4 rounded-xl bg-green-50 px-4 py-3 font-semibold text-green-900">{{ notice }}</p>

    <!-- Add or edit -->
    <form v-if="editing !== null" class="mt-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-line sm:p-6" @submit.prevent="submit">
      <h2 class="text-xl">{{ editing === 'new' ? 'Add a product' : 'Edit product' }}</h2>
      <div class="mt-3 grid gap-3 sm:grid-cols-2">
        <label class="text-sm font-semibold text-ink-soft">Name
          <input v-model="form.name" type="text" maxlength="80" required :class="field" />
        </label>
        <label class="text-sm font-semibold text-ink-soft">Kind
          <select v-model="form.category" :class="field"><option v-for="(c, k) in CATEGORY_TEXT" :key="k" :value="k">{{ c.label }}</option></select>
        </label>
        <label class="text-sm font-semibold text-ink-soft sm:col-span-2">Short description <span class="font-normal">(customers see it)</span>
          <input v-model="form.description" type="text" maxlength="300" placeholder="Fits Samsung and Tecno phones with USB-C" :class="field" />
        </label>
        <label class="text-sm font-semibold text-ink-soft">Price (KES, whole shillings)
          <input v-model.number="form.priceKes" type="number" min="1" step="1" inputmode="numeric" required :class="field" />
        </label>
        <label v-if="editing === 'new'" class="text-sm font-semibold text-ink-soft">How many in stock
          <input v-model.number="form.stock" type="number" min="0" step="1" inputmode="numeric" :class="field" />
        </label>
        <label v-else class="text-sm font-semibold text-ink-soft">Counted on the shelf <span class="font-normal">(corrects the stock)</span>
          <input v-model.number="form.countTo" type="number" min="0" step="1" inputmode="numeric" :class="field" />
        </label>
        <label class="flex items-center gap-2 font-semibold text-night sm:col-span-2"><input v-model="form.active" type="checkbox" class="h-5 w-5 accent-[#1a5fc0]" /> On sale in the online shop</label>
      </div>
      <div class="mt-4 flex gap-3">
        <button type="submit" class="btn btn-primary" :disabled="saving">Save</button>
        <button type="button" class="btn btn-outline" @click="editing = null">Cancel</button>
      </div>
    </form>

    <p v-if="!products.length && !error" class="mt-10 text-ink-soft">No products yet.<template v-if="isAdmin"> Add the first one.</template></p>

    <ul v-if="products.length" class="mt-5 overflow-hidden rounded-3xl bg-white ring-1 ring-line">
      <li v-for="(p, i) in products" :key="p.id" class="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-5" :class="[i > 0 ? 'border-t border-line' : '', p.active ? '' : 'opacity-60']">
        <div class="min-w-0 flex-[1_1_14rem]">
          <p class="font-bold text-night">{{ p.name }} <span v-if="!p.active" class="ml-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-700">Hidden</span></p>
          <p class="text-sm text-ink-soft">{{ CATEGORY_TEXT[p.category]?.label }} · {{ formatKes(p.priceCents) }} · <strong :class="p.stock === 0 ? 'text-red-700' : 'text-night'">{{ p.stock }} in stock</strong></p>
        </div>
        <form class="flex items-center gap-2" @submit.prevent="restock(p)">
          <label class="sr-only" :for="`restock-${p.id}`">How many arrived</label>
          <input :id="`restock-${p.id}`" v-model.number="restockQty[p.id]" type="number" min="1" step="1" inputmode="numeric" placeholder="+ qty" class="w-20 rounded-xl border border-field px-3 py-2" />
          <button type="submit" class="btn btn-outline !min-h-10 !py-1.5 text-sm" :disabled="saving">Add stock</button>
        </form>
        <button v-if="isAdmin" type="button" class="rounded-full px-3 py-2 text-sm font-semibold text-deep hover:bg-mist" @click="startEdit(p)">Edit</button>
      </li>
    </ul>
  </section>
</template>
