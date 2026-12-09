<script setup lang="ts">
// Questions open on tap, as rows between hairlines. Plain details elements, so they also work without scripts.
withDefaults(defineProps<{ items: { question: string; answer: string }[]; columns?: boolean }>(), { columns: false })
</script>

<template>
  <div class="grid items-start" :class="columns ? 'md:grid-cols-2 md:gap-x-14' : ''">
    <details v-for="(item, i) in items" :key="item.question" class="group border-t border-line py-1 last:border-b" :class="columns && i === items.length - 2 ? 'md:border-b' : ''" :open="i === 0">
      <summary class="flex min-h-16 cursor-pointer list-none items-center gap-4 py-3 [&::-webkit-details-marker]:hidden">
        <h3 class="min-w-0 flex-1 text-lg font-medium leading-snug transition group-hover:text-deep">{{ item.question }}</h3>
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-night/20 text-night transition group-open:rotate-45 group-open:border-night group-open:bg-night group-open:text-white"><Icon name="plus" :size="18" /></span>
      </summary>
      <p class="max-w-prose pb-5 leading-relaxed text-ink-soft">{{ item.answer }}</p>
    </details>
  </div>
</template>
