<script setup lang="ts">
// Four photos, one per service, as the home page navigation.
import { SERVICES } from '~/data/services'

const shape: Record<string, string> = {
  tl: 'rounded-[2rem] rounded-tr-[5rem]',
  tr: 'rounded-[2rem]',
  bl: 'rounded-[2rem]',
  br: 'rounded-[2rem] rounded-bl-[5rem]'
}
const tint: Record<string, string> = { tl: 'bg-soft', tr: 'bg-horizon', bl: 'bg-deep', br: 'bg-soft' }
</script>

<template>
  <div class="grid grid-cols-2 gap-3 sm:gap-5">
    <NuxtLink
      v-for="s in SERVICES"
      :key="s.slug"
      :to="`/services/${s.slug}/`"
      class="group relative block aspect-square overflow-hidden"
      :class="[shape[s.tile], tint[s.tile]]"
    >
      <Photo :name="s.photo" priority sizes="(min-width: 1024px) 25vw, 50vw" class="transition duration-500 group-hover:scale-105" />
      <span
        class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/85 to-transparent p-4 pt-10 text-lg font-bold leading-tight text-white sm:p-6 sm:text-xl"
      >
        {{ s.short }}
      </span>
    </NuxtLink>
  </div>
</template>
