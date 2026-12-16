<script setup lang="ts">
import { PHOTOS, type PhotoName } from '~/data/photos'
import { HERO_SLIDES } from '~/data/heroSlides'
const base = useRuntimeConfig().app.baseURL

usePageSeo('Photo and video credits', 'Credits for the photographs and the water animation used on the ELLLATECH website.')
const entries = Object.entries(PHOTOS) as [PhotoName, (typeof PHOTOS)[PhotoName]][]
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap py-12 sm:py-16">
        <h1 class="mt-2 text-4xl sm:text-5xl">Image and video credits</h1>
        <p class="mt-4 max-w-2xl text-lg text-ink-soft">The photographs listed below are free to use under the Unsplash licence, apart from the carpet-washing pictures, which were generated for ELLLATECH. We credit the photographers here with thanks. The logo is ELLLATECH's own. Some photos have been cropped or lightly edited.</p>
      </div>
    </section>

    <section class="wrap py-12 sm:py-16">
      <h2 class="text-3xl">Lagoon water animation</h2>
      <p class="mt-3 max-w-2xl text-ink-soft">The six-second loop and its still poster were created for ELLLATECH by simulating sunlight passing through rippling water. They are original project artwork for commercial use. No third-party footage is used.</p>
      <h2 class="mt-10 text-3xl">Sunwash carpet rinse</h2>
      <p class="mt-3 max-w-2xl text-ink-soft">The carpet scene and posters use imagery generated with OpenAI for ELLLATECH. The water spray and reflections were animated in code. These are original project visuals for commercial use under the OpenAI Terms of Use. They do not show a customer’s carpet or actual premises.</p>
      <h2 class="mb-5 mt-10 text-3xl">Home page photographs</h2>
      <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <li v-for="s in HERO_SLIDES" :key="s.name" class="card overflow-hidden">
          <img :src="`${base}hero/${s.name}-800.webp`" :alt="s.alt" width="800" height="564" loading="lazy" class="h-auto w-full" />
          <div class="p-4">
            <p class="font-bold text-night">{{ s.credit }}</p>
            <a :href="s.source" target="_blank" rel="noopener" class="text-deep underline">View on Unsplash</a>
          </div>
        </li>
      </ul>
      <h2 class="mb-5 mt-10 text-3xl">Photographs</h2>
      <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="[name, p] in entries" :key="name" class="card overflow-hidden">
          <GalleryPhoto :name="name" cropped />
          <div class="p-4">
            <p class="font-bold text-night">{{ p.credit }}</p>
            <a v-if="p.source" :href="p.source" target="_blank" rel="noopener" class="text-deep underline">View on Unsplash</a>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
