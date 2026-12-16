<script setup lang="ts">
// The rotating photographs in the home hero. The first photo loads with the page; the others are fetched a
// moment after it has finished loading, so the first view stays fast on a weak connection. It moves on its own
// only when the visitor has not asked their device to reduce motion, and anyone can pause it, swipe, or pick a slide.
import { HERO_SLIDES } from '~/data/heroSlides'

const base = useRuntimeConfig().app.baseURL
const slides = HERO_SLIDES
const current = ref(0)
const paused = ref(false)
const wanted = ref(new Set([0]))
const reduced = ref(false)
const show = (i: number) => {
  current.value = (i + slides.length) % slides.length
  wanted.value.add(current.value).add((current.value + 1) % slides.length)
}
// A visitor's own choice restarts the 5 seconds, so the slide they picked is not taken away at once.
const choose = (i: number) => { show(i); start() }

const file = (name: string, w: number, type: string) => `${base}hero/${name}-${w}.${type}`
const set = (name: string, type: string) => `${file(name, 800, type)} 800w, ${file(name, 1280, type)} 1280w`

// Swipe sideways on a touch screen.
let startX = 0
let startY = 0
const touchStart = (e: TouchEvent) => { startX = e.touches[0]!.clientX; startY = e.touches[0]!.clientY }
const touchEnd = (e: TouchEvent) => {
  const dx = e.changedTouches[0]!.clientX - startX
  const dy = e.changedTouches[0]!.clientY - startY
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) choose(current.value + (dx < 0 ? 1 : -1))
}

let timer: ReturnType<typeof setInterval> | undefined
function start() {
  clearInterval(timer)
  timer = setInterval(() => { if (!paused.value && !document.hidden) show(current.value + 1) }, 5000)
}
onMounted(() => {
  reduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const preload = () => setTimeout(() => wanted.value.add(1), 1200)
  if (document.readyState === 'complete') preload()
  else window.addEventListener('load', preload, { once: true })
  if (reduced.value) paused.value = true
  start()
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="dusk-slides" role="group" aria-roledescription="carousel" aria-label="What we do" @touchstart.passive="touchStart" @touchend.passive="touchEnd">
    <template v-for="(s, i) in slides" :key="s.name">
      <picture v-if="wanted.has(i)" class="dusk-slide" :class="{ on: i === current }" :aria-hidden="i !== current">
        <source type="image/avif" :srcset="set(s.name, 'avif')" sizes="(min-width:840px) 560px, 92vw" />
        <img :src="file(s.name, 800, 'webp')" :srcset="set(s.name, 'webp')" sizes="(min-width:840px) 560px, 92vw" :alt="i === current ? s.alt : ''" width="800" height="564" :loading="i === 0 ? 'eager' : 'lazy'" :fetchpriority="i === 0 ? 'high' : undefined" decoding="async" />
      </picture>
    </template>
    <p class="dusk-slide-label" aria-live="off">{{ slides[current]!.label }}</p>
    <div class="dusk-slide-controls">
      <button v-for="(s, i) in slides" :key="s.name" type="button" class="dusk-dot" :class="{ on: i === current }" :aria-label="`Show ${s.label}`" :aria-current="i === current" @click="choose(i)"><span /></button>
      <button type="button" class="dusk-pause" :aria-label="paused ? 'Play the slideshow' : 'Pause the slideshow'" @click="paused = !paused">
        <svg v-if="!paused" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1.5" /><rect x="14" y="4" width="5" height="16" rx="1.5" /></svg>
        <svg v-else aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5Z" /></svg>
      </button>
    </div>
  </div>
</template>
