<script setup lang="ts">
import { PHOTOS, type PhotoName } from '~/data/photos'

// A responsive photo: a small file for phones and the full one for large screens, with its real
// size set up front so the page does not jump while it loads. Cropping is done with CSS classes.
const props = defineProps<{
  name: PhotoName
  /** Load straight away (top of the page) instead of when scrolled near. */
  priority?: boolean
  sizes?: string
}>()

const base = useRuntimeConfig().app.baseURL
const info = computed(() => PHOTOS[props.name])
const src = computed(() => `${base}photos/${props.name}.webp`)
const set = (type: string) => `${base}photos/${props.name}-800.${type} 800w, ${base}photos/${props.name}.${type} 1400w`
// Phones are told the picture is narrower than the screen so they take the small file: on a 3x screen the
// large one is two to three times the download for a difference that is hard to see.
const sizes = computed(() => props.sizes ?? '(min-width: 1024px) 50vw, 60vw')
</script>

<template>
  <!-- AVIF is about a fifth smaller; older phones take the WebP. The picture element adds no box. -->
  <picture class="contents">
    <source type="image/avif" :srcset="set('avif')" :sizes="sizes" />
    <img
      :src="src"
      :srcset="set('webp')"
      :sizes="sizes"
      :alt="info.alt"
      :width="info.w"
      :height="info.h"
      :loading="priority ? 'eager' : 'lazy'"
      :fetchpriority="priority ? 'high' : undefined"
      decoding="async"
      class="h-full w-full object-cover"
      :style="{ objectPosition: info.position }"
    />
  </picture>
</template>
