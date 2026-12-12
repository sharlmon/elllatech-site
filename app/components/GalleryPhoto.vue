<script setup lang="ts">
import { PHOTOS, type PhotoName } from '~/data/photos'

// A photo shown at its natural shape, for the masonry gallery.
const props = defineProps<{ name: PhotoName; cropped?: boolean }>()
const base = useRuntimeConfig().app.baseURL
const info = computed(() => PHOTOS[props.name])
</script>

<template>
  <picture class="contents">
    <source type="image/avif" :srcset="`${base}photos/${name}-800.avif`" />
    <img
      :src="`${base}photos/${name}-800.webp`"
      :alt="info.alt"
      :width="info.w"
      :height="info.h"
      loading="lazy"
      decoding="async"
      class="block w-full"
      :class="cropped ? 'aspect-[16/10] object-cover' : 'h-auto'"
      :style="cropped ? { objectPosition: info.position } : undefined"
    />
  </picture>
</template>
