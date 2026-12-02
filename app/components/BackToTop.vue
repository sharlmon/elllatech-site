<script setup lang="ts">
// Appears after a long scroll. Sits above the phone action bar.
const show = ref(false)
onMounted(() => {
  const update = () => (show.value = window.scrollY > 900)
  update()
  window.addEventListener('scroll', update, { passive: true })
  onBeforeUnmount(() => window.removeEventListener('scroll', update))
})
const top = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
</script>

<template>
  <button
    v-show="show"
    type="button"
    class="fixed bottom-20 right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-night text-white shadow-lg shadow-deep/30 transition hover:bg-deep md:bottom-6 md:right-6"
    aria-label="Back to top"
    @click="top"
  >
    <Icon name="chevron" :size="24" class="rotate-180" />
  </button>
</template>
