<script setup lang="ts">
// Questions open on tap. Plain details elements, so they also work without scripts.
defineProps<{ items: { question: string; answer: string }[] }>()
</script>

<template>
  <div class="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
    <details v-for="item in items" :key="item.question" class="group">
      <summary class="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-lg font-semibold text-night [&::-webkit-details-marker]:hidden">
        {{ item.question }}
        <Icon name="plus" :size="22" class="shrink-0 text-purple transition group-open:rotate-45" />
      </summary>
      <p class="px-5 pb-5 text-ink-soft">{{ item.answer }}</p>
    </details>
  </div>
</template>
