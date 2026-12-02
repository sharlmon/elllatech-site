<script setup lang="ts">
// Four photos cut into the logo's four shapes: rounded tile, quarter circle, quarter circle, rounded tile.
import { SERVICES } from '~/data/services'

const shape: Record<string, string> = {
  tl: 'rounded-[2rem]',
  tr: 'rounded-tr-[100%] rounded-bl-[1rem] rounded-tl-[1rem] rounded-br-[1rem]',
  bl: 'rounded-bl-[100%] rounded-tr-[1rem] rounded-tl-[1rem] rounded-br-[1rem]',
  br: 'rounded-[2rem]'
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
      <!-- The deep quarter circle is cut away at the bottom left, so its label sits at the top right. -->
      <span
        class="absolute inset-x-0 p-4 text-lg font-bold leading-tight text-white sm:p-6 sm:text-xl"
        :class="s.tile === 'bl' ? 'top-0 bg-gradient-to-b from-night/85 to-transparent pb-10 text-right' : 'bottom-0 bg-gradient-to-t from-night/85 to-transparent pt-10'"
      >
        {{ s.short }}
      </span>
    </NuxtLink>
  </div>
</template>
