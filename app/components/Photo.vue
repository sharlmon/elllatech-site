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
const srcset = computed(() => `${base}photos/${props.name}-800.webp 800w, ${base}photos/${props.name}.webp 1400w`)
</script>

<template>
  <img
    :src="src"
    :srcset="srcset"
    :sizes="sizes ?? '(min-width: 1024px) 50vw, 100vw'"
    :alt="info.alt"
    :width="info.w"
    :height="info.h"
    :loading="priority ? 'eager' : 'lazy'"
    :fetchpriority="priority ? 'high' : undefined"
    decoding="async"
    class="h-full w-full object-cover"
    :style="{ objectPosition: info.position }"
  />
</template>
