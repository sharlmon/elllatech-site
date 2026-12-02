<script setup lang="ts">
import { PHOTOS, type PhotoName } from '~/data/photos'

// A photo shown at its natural shape, for the masonry gallery.
const props = defineProps<{ name: PhotoName }>()
const base = useRuntimeConfig().app.baseURL
const info = computed(() => PHOTOS[props.name])
</script>

<template>
  <img
    :src="`${base}photos/${name}-800.webp`"
    :alt="info.alt"
    :width="info.w"
    :height="info.h"
    loading="lazy"
    decoding="async"
    class="block h-auto w-full transition duration-500 group-hover:scale-[1.03]"
  />
</template>
