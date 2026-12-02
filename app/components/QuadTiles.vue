<script setup lang="ts">
// The logo's four tiles, made interactive: each tile is one line of work and links to its page.
// Colours and shapes follow the mark: soft purple, amber quarter circle (curved top right),
// deep quarter circle (curved bottom left), soft purple. Text sits on the flat side of each quarter
// circle so the curve never cuts into it.
import { SERVICES } from '~/data/services'

const look: Record<string, string> = {
  tl: 'bg-soft text-night rounded-[2rem] justify-between p-5',
  tr: 'bg-horizon text-night rounded-tr-[100%] justify-end gap-3 p-5',
  bl: 'bg-deep text-white rounded-bl-[100%] justify-start items-end text-right gap-3 p-5',
  br: 'bg-soft text-night rounded-[2rem] justify-between p-5'
}
</script>

<template>
  <div class="grid aspect-square w-full max-w-md grid-cols-2 grid-rows-2 gap-3 sm:gap-4">
    <NuxtLink
      v-for="s in SERVICES"
      :key="s.slug"
      :to="`/services/${s.slug}/`"
      class="group flex flex-col transition hover:-translate-y-1 hover:shadow-xl hover:shadow-deep/20"
      :class="look[s.tile]"
      :aria-label="s.name"
    >
      <Icon :name="s.icon" :size="34" />
      <span class="flex items-center gap-2 text-lg font-bold leading-tight">
        {{ s.short }}
        <Icon name="arrow" :size="20" class="shrink-0 transition group-hover:translate-x-1" />
      </span>
    </NuxtLink>
  </div>
</template>
