<script setup lang="ts">
// The symbol with the name set in type, so it stays sharp and readable at phone sizes (the full
// logo artwork has a line of small text that blurs below about 200px wide).
defineProps<{ onDark?: boolean }>()
const base = useRuntimeConfig().app.baseURL
</script>

<template>
  <span class="flex items-center gap-2.5">
    <img :src="`${base}brand/ELLLATECH-symbol.svg`" alt="" width="44" height="44" class="h-11 w-11 shrink-0" />
    <span class="leading-none">
      <span class="block text-[1.35rem] font-semibold tracking-[0.02em]" :class="onDark ? 'text-white' : 'text-night'">ELLLATECH</span>
      <span class="mt-1 block text-[0.62rem] font-bold uppercase tracking-[0.24em]" :class="onDark ? 'text-lavender' : 'text-purple'">Horizon Limited</span>
    </span>
  </span>
</template>
