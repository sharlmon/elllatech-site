<script setup lang="ts">
import { PHOTOS, type PhotoName } from '~/data/photos'

usePageSeo('Photo credits', 'Credits for the photographs used on the ELLLATECH website.')
const entries = Object.entries(PHOTOS) as [PhotoName, (typeof PHOTOS)[PhotoName]][]
const base = useRuntimeConfig().app.baseURL
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap py-12 sm:py-16">
        <p class="eyebrow">Photo credits</p>
        <h1 class="mt-2 text-4xl sm:text-5xl">Thank you to the photographers</h1>
        <p class="mt-4 max-w-2xl text-lg text-ink-soft">The photographs on this website are free to use under the Unsplash licence. We credit the photographers here with thanks. The logo is ELLLATECH's own. Some photos have been cropped or lightly edited.</p>
      </div>
    </section>

    <section class="wrap py-12 sm:py-16">
      <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="[name, p] in entries" :key="name" class="card overflow-hidden">
          <img :src="`${base}photos/${name}-800.webp`" :alt="p.alt" loading="lazy" class="aspect-[16/10] w-full object-cover" :style="{ objectPosition: p.position }" />
          <div class="p-4">
            <p class="font-bold text-night">{{ p.credit }}</p>
            <a :href="p.source" target="_blank" rel="noopener" class="text-deep underline">View on Unsplash</a>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
