<!-- The full-width photographs at the top of the home page, one per line of work, each with its own
     headline and next step. -->
<script setup lang="ts">
import type { PhotoName } from '~/data/photos'

const slides: { label: string; title: string; text: string; photo: PhotoName; to: string; action: string }[] = [
  { label: 'Carpet wash and laundry', title: 'Clean carpets, picked up and brought back.', text: 'Book a carpet wash in a minute, see the price up front and follow it until it is home again.', photo: 'laundry-4', to: '/book/carpet/', action: 'Book a carpet wash' },
  { label: 'Phone repairs and accessories', title: 'Your phone fixed, with the price agreed first.', text: 'Book a repair, approve the quote on your phone, and order chargers, cables and covers to collect.', photo: 'ict-3', to: '/book/repair/', action: 'Book a repair' },
  { label: 'M-Pesa and banking', title: 'M-Pesa and bank agent, at our counter.', text: 'M-Pesa deposits and withdrawals, and banking agent services, with friendly help if you are not sure how something works.', photo: 'fintech-3', to: '/services/fintech/', action: 'See agent services' },
  { label: 'For businesses', title: 'Move your business online, step by step.', text: 'Websites, simple business tools and moving paper work to digital, explained in plain language.', photo: 'digital-2', to: '/for-business/', action: 'See how we help' }
]

const current = ref(0)
// Only the photograph on screen is fetched at first; the next one follows once the page is ready.
const wanted = ref(new Set([0]))
watch(current, i => wanted.value.add(i).add((i + 1) % slides.length))
const held = ref(false)
const slide = computed(() => slides[current.value]!)
const show = (i: number) => { current.value = (i + slides.length) % slides.length }

// Swipe sideways on a touch screen to change slide.
let startX = 0
let startY = 0
const touchStart = (e: TouchEvent) => { startX = e.touches[0]!.clientX; startY = e.touches[0]!.clientY; held.value = true }
const touchEnd = (e: TouchEvent) => {
  held.value = false
  const dx = e.changedTouches[0]!.clientX - startX
  const dy = e.changedTouches[0]!.clientY - startY
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) show(current.value + (dx < 0 ? 1 : -1))
}

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  const fetchNext = () => { wanted.value.add(1) }
  if (document.readyState === 'complete') setTimeout(fetchNext, 1500)
  else window.addEventListener('load', () => setTimeout(fetchNext, 1500), { once: true })
  // No automatic movement for people who have asked their device to reduce it.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => { if (!held.value) show(current.value + 1) }, 7000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section class="hero-slides" aria-roledescription="carousel" aria-label="What we do" @mouseenter="held = true" @mouseleave="held = false" @focusin="held = true" @focusout="held = false" @touchstart.passive="touchStart" @touchend.passive="touchEnd">
    <template v-for="(item, i) in slides" :key="item.photo">
      <Photo v-if="wanted.has(i)" :name="item.photo" sizes="100vw" :priority="i === 0" class="hero-slides__photo" :class="{ 'hero-slides__photo--on': i === current }" alt="" />
    </template>
    <div class="hero-slides__shade" />
    <div class="wrap relative flex min-w-0 flex-col justify-end pb-28 pt-10 md:justify-center md:pb-36">
      <!-- A quiet slide counter gives the headline a clear starting line. -->
      <p class="flex items-center gap-3 text-xs font-semibold tracking-[0.28em] text-white/70" aria-hidden="true">
        <span class="tabular-nums text-white">{{ String(current + 1).padStart(2, '0') }}</span>
        <span class="h-px w-10 bg-sun" />
        <span class="tabular-nums">{{ String(slides.length).padStart(2, '0') }}</span>
      </p>
      <h1 class="mt-5 max-w-[15ch] text-[clamp(2.1rem,5.2vw,4.1rem)] !leading-[1.04] !tracking-[-0.04em]">{{ slide.title }}</h1>
      <p class="mt-5 max-w-[30rem] text-[0.98rem] leading-[1.65] text-white/75 sm:text-lg sm:leading-relaxed">{{ slide.text }}</p>
      <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-10">
        <NuxtLink :to="slide.to" class="btn btn-accent">{{ slide.action }} <Icon name="arrow-up-right" :size="18" /></NuxtLink>
        <NuxtLink to="/help-me-choose/" class="inline-flex min-h-12 items-center gap-2 font-semibold text-white underline decoration-white/40 decoration-1 underline-offset-[6px] transition hover:decoration-sun">Help me choose</NuxtLink>
      </div>
    </div>
    <!-- Slide controls sit on the same left edge as the words, not in the middle. -->
    <div class="absolute inset-x-0 bottom-5 md:bottom-8">
      <div class="wrap flex items-center justify-between gap-4">
        <div class="flex gap-2">
          <button v-for="(item, i) in slides" :key="item.label" type="button" class="group py-3" :aria-label="`Show slide ${i + 1}: ${item.label}`" :aria-current="i === current || undefined" @click="show(i)">
            <span class="block h-[3px] rounded-full transition-all duration-500" :class="i === current ? 'w-12 bg-sun' : 'w-6 bg-white/35 group-hover:bg-white/60'" />
          </button>
        </div>
        <div class="hidden gap-3 md:flex">
          <button type="button" class="hero-slides__arrow" aria-label="Previous slide" @click="show(current - 1)"><Icon name="arrow-left" :size="20" /></button>
          <button type="button" class="hero-slides__arrow" aria-label="Next slide" @click="show(current + 1)"><Icon name="arrow-right" :size="20" /></button>
        </div>
      </div>
    </div>
  </section>
</template>
