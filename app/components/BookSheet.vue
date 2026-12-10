<script setup lang="ts">
// The "Book" button in the phone's bottom bar opens this: the two things you book, as big targets.
const open = useState('book-sheet', () => false)
const route = useRoute()
watch(() => route.fullPath, () => (open.value = false))
onMounted(() => {
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape') open.value = false }
  window.addEventListener('keydown', key)
  onBeforeUnmount(() => window.removeEventListener('keydown', key))
})
const options = [
  { to: '/book/carpet/', icon: 'carpet', title: 'Carpet wash', text: 'We collect, wash and return, or you drop off.' },
  { to: '/book/repair/', icon: 'wrench', title: 'Phone repair', text: 'Tell us what is wrong and follow the repair.' }
]
</script>

<template>
  <div v-if="open">
    <div class="sheet-backdrop" aria-hidden="true" @click="open = false" />
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Book a service">
      <div class="sheet__grip" />
      <h2 class="text-2xl">What would you like to book?</h2>
      <ul class="mt-4 space-y-3">
        <li v-for="o in options" :key="o.to">
          <NuxtLink :to="o.to" class="tile !flex-row items-center gap-4">
            <span class="tile__icon"><Icon :name="o.icon" :size="24" /></span>
            <span class="block"><span class="block font-semibold text-night">{{ o.title }}</span><span class="mt-0.5 block text-sm leading-snug text-ink-soft">{{ o.text }}</span></span>
          </NuxtLink>
        </li>
      </ul>
      <button type="button" class="btn btn-outline mt-4 w-full" @click="open = false">Not now</button>
    </div>
  </div>
</template>
