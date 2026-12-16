<script setup lang="ts">
// A short record of what was booked, for the confirmation screen. It never holds the person's name,
// phone number or tracking link, so it is safe to read out or copy to someone else.
defineProps<{ rows: { label: string; value: string }[]; next: string }>()
</script>

<template>
  <div class="mt-6 rounded-2xl bg-grouped p-4 text-left text-sm">
    <p class="font-semibold text-night">What you booked</p>
    <dl class="mt-2 divide-y divide-line">
      <div v-for="r in rows" :key="r.label" class="flex items-start justify-between gap-4 py-2">
        <dt class="text-ink-soft">{{ r.label }}</dt>
        <dd class="text-right font-semibold text-night">{{ r.value }}</dd>
      </div>
    </dl>
    <p class="mt-3 text-night"><strong>Next:</strong> {{ next }}</p>
  </div>
</template>
