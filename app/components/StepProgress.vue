<script setup lang="ts">
defineProps<{ steps: string[], current: number }>()
defineEmits<{ go: [step: number] }>()
</script>

<template>
  <nav class="lagoon-progress" aria-label="Booking steps">
    <p aria-live="polite">Step {{ current }} of {{ steps.length }}<span class="sr-only"> · {{ steps[current - 1] }}</span></p>
    <ol>
      <li v-for="(step, i) in steps" :key="step">
        <button
          type="button"
          :disabled="i + 1 >= current"
          :aria-current="i + 1 === current ? 'step' : undefined"
          :aria-label="i + 1 < current ? `Go back to step ${i + 1}: ${step}` : `Step ${i + 1}: ${step}`"
          @click="$emit('go', i + 1)"
        >
          <span>{{ step }}</span>
        </button>
      </li>
    </ol>
  </nav>
</template>
