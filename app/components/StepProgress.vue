<script setup lang="ts">
// Where the customer is in a form split into steps: "Step 2 of 3", the step's name, and a bar.
// Finished steps can be tapped to go back to them.
const props = defineProps<{ steps: string[]; current: number }>()
defineEmits<{ go: [step: number] }>()
const label = computed(() => props.steps[props.current - 1] ?? '')
</script>

<template>
  <nav aria-label="Booking steps">
    <p class="text-sm font-semibold text-ink-soft">Step {{ current }} of {{ steps.length }} · <span class="text-night">{{ label }}</span></p>
    <ol class="mt-3 grid gap-2" :style="{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }">
      <li v-for="(s, i) in steps" :key="s">
        <button
          type="button"
          class="group block w-full text-left disabled:cursor-default"
          :disabled="i + 1 >= current"
          :aria-current="i + 1 === current ? 'step' : undefined"
          :aria-label="i + 1 < current ? `Go back to step ${i + 1}: ${s}` : `Step ${i + 1}: ${s}`"
          @click="$emit('go', i + 1)"
        >
          <span class="block h-1.5 rounded-full transition-colors" :class="i + 1 < current ? 'bg-deep' : i + 1 === current ? 'bg-sun' : 'bg-line'" />
          <span class="mt-1.5 hidden text-xs font-semibold sm:block" :class="i + 1 === current ? 'text-night' : i + 1 < current ? 'text-deep group-hover:underline' : 'text-ink-soft'">{{ s }}</span>
        </button>
      </li>
    </ol>
  </nav>
</template>
