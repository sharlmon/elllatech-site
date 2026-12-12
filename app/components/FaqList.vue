<script setup lang="ts">
// Questions open on tap, each on its own card. Plain details elements, so they also work without scripts.
withDefaults(defineProps<{ items: { question: string; answer: string }[]; columns?: boolean }>(), { columns: false })
</script>

<template>
  <div class="grid items-start gap-3" :class="columns ? 'md:grid-cols-2 md:gap-4' : ''">
    <details v-for="(item, i) in items" :key="item.question" class="group rounded-2xl border border-line bg-white p-5 open:border-deep md:p-6" :open="i === 0">
      <summary class="flex min-h-11 cursor-pointer list-none items-center gap-4 [&::-webkit-details-marker]:hidden">
        <span class="kpi-icon"><Icon name="question" :size="20" /></span>
        <h3 class="min-w-0 flex-1 text-lg leading-snug">{{ item.question }}</h3>
        <Icon name="chevron" :size="20" class="shrink-0 text-purple transition-transform group-open:rotate-180" />
      </summary>
      <p class="mt-4 leading-relaxed text-ink-soft">{{ item.answer }}</p>
    </details>
  </div>
</template>
