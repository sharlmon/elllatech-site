<script setup lang="ts">
import { formatWhen } from '~/data/booking'

// Where a carpet wash or repair has got to: a row of step icons with a filled line for a quick
// glance, then each step with when it happened. The current step says "Now", the one after it
// "Next", and a step that was passed over (a repair not done after a declined quote) says so.
export interface TimelineStep { key: string; title: string; icon: string; at?: number; skipped?: boolean; note?: string }
const props = defineProps<{ steps: TimelineStep[]; current: number }>()

const percent = computed(() => props.steps.length > 1 ? Math.round((props.current / (props.steps.length - 1)) * 100) : 100)
const state = (i: number) => (props.steps[i]!.skipped ? 'skipped' : i < props.current ? 'done' : i === props.current ? 'now' : 'later')
</script>

<template>
  <section class="mt-8 rounded-3xl bg-white p-5 shadow-sm sm:p-7" aria-label="Progress">
    <!-- Quick glance: icons on a line that fills up to the current step. -->
    <div class="flex items-center justify-between text-sm">
      <p class="font-semibold text-night">Step {{ current + 1 }} of {{ steps.length }}</p>
      <p class="text-ink-soft">{{ steps[current]?.title }}</p>
    </div>
    <div class="relative mt-4" aria-hidden="true">
      <div class="absolute inset-x-4 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
      <div class="absolute left-4 top-1/2 h-1 -translate-y-1/2 rounded-full bg-deep transition-[width] duration-500" :style="{ width: `calc((100% - 2rem) * ${percent / 100})` }" />
      <ol class="relative flex justify-between">
        <li v-for="(s, i) in steps" :key="s.key">
          <span
            class="grid h-8 w-8 place-items-center rounded-full sm:h-9 sm:w-9"
            :class="{
              'bg-deep text-white': state(i) === 'done',
              'bg-horizon text-night ring-4 ring-soft/30': state(i) === 'now',
              'border border-line bg-white text-ink-soft': state(i) === 'later',
              'border border-dashed border-line bg-white text-ink-soft/60': state(i) === 'skipped'
            }"
          ><Icon :name="state(i) === 'done' ? 'check' : s.icon" :size="16" /></span>
        </li>
      </ol>
    </div>

    <!-- Each step, with when it happened. -->
    <ol class="mt-7">
      <li v-for="(s, i) in steps" :key="s.key" class="relative flex gap-4 pb-5 last:pb-0" :aria-current="state(i) === 'now' ? 'step' : undefined">
        <span v-if="i < steps.length - 1" class="absolute left-[11px] top-7 h-[calc(100%-1.75rem)] w-0.5" :class="i < current ? 'bg-deep' : 'bg-line'" aria-hidden="true" />
        <span class="relative mt-0.5 h-6 w-6 shrink-0 rounded-full border-2" :class="{
          'border-deep bg-deep': state(i) === 'done',
          'border-deep bg-horizon': state(i) === 'now',
          'border-line bg-white': state(i) === 'later' || state(i) === 'skipped'
        }" aria-hidden="true" />
        <div class="min-w-0 flex-1">
          <p class="flex flex-wrap items-center gap-2">
            <span class="font-semibold" :class="state(i) === 'later' || state(i) === 'skipped' ? 'text-ink-soft' : 'text-night'" :style="state(i) === 'skipped' ? 'text-decoration: line-through' : ''">{{ s.title }}</span>
            <span v-if="state(i) === 'now'" class="rounded-full bg-mist px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-deep">Now</span>
            <span v-else-if="i === current + 1 && !s.skipped" class="rounded-full bg-grouped px-2 py-0.5 text-xs font-semibold text-ink-soft">Next</span>
            <span v-else-if="state(i) === 'skipped'" class="text-xs text-ink-soft">Not needed</span>
            <span class="sr-only">{{ state(i) === 'done' ? '(done)' : state(i) === 'later' ? '(still to come)' : '' }}</span>
          </p>
          <p v-if="s.at && (state(i) === 'done' || state(i) === 'now')" class="text-sm text-ink-soft">{{ formatWhen(s.at) }}</p>
          <p v-if="s.note" class="text-sm text-ink-soft">{{ s.note }}</p>
        </div>
      </li>
    </ol>
  </section>
</template>
