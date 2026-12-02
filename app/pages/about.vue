<script setup lang="ts">
import { SERVICES } from '~/data/services'

const base = useRuntimeConfig().app.baseURL

usePageSeo('About us', 'ELLLATECH HORIZON LIMITED brings everyday services and digital work under one name: laundry and carpet wash, fintech services, ICT accessories and repair, and digital solutions.')

const values = [
  { title: 'Plain', text: 'Short sentences, no jargon. We say what we do and what it costs.' },
  { title: 'Reliable', text: 'We say only what we can deliver, and when.' },
  { title: 'Warm', text: 'Friendly, never pushy. We greet people by name.' },
  { title: 'Modern', text: 'Clean, simple and easy to use, in person and online.' }
]
</script>

<template>
  <div>
    <section class="bg-mist">
      <div class="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p class="eyebrow">About us</p>
          <h1 class="mt-2 max-w-3xl text-4xl sm:text-5xl">Everyday services and digital work, under one name</h1>
          <p class="mt-5 max-w-2xl text-lg text-ink-soft">
            ELLLATECH HORIZON LIMITED brings services people use every day together with digital work for other businesses. The four tiles in our logo are the four lines of work, sitting together as one business. The amber quarter circle is the horizon in our name: the point we keep looking toward.
          </p>
        </div>
        <img :src="`${base}brand/ELLLATECH-symbol-color.svg`" alt="The ELLLATECH mark: four tiles and an amber horizon" width="320" height="320" class="float-slow mx-auto w-56 sm:w-72" />
      </div>
    </section>

    <section class="wrap py-14 sm:py-16">
      <h2 class="text-3xl">Four lines of work</h2>
      <ul class="mt-6 grid gap-4 sm:grid-cols-2">
        <li v-for="s in SERVICES" :key="s.slug">
          <NuxtLink :to="`/services/${s.slug}/`" class="card flex h-full items-start gap-4 p-5 hover:border-soft">
            <Icon :name="s.icon" :size="28" class="mt-1 shrink-0 text-purple" />
            <span>
              <span class="block text-xl font-bold text-night">{{ s.name }}</span>
              <span class="mt-1 block text-ink-soft">{{ s.summary }}</span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="wrap grid items-center gap-10 pb-14 sm:pb-16 lg:grid-cols-2">
      <div v-reveal class="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-xl shadow-deep/10">
        <Photo name="step-confirm" />
      </div>
      <div>
        <p class="eyebrow">What we stand for</p>
        <h2 class="mt-2 text-3xl sm:text-4xl">Say what we do, say what it costs</h2>
        <p class="mt-4 text-lg text-ink-soft">We would rather be clear than clever. You get the details and the price before we start, and we only promise what we can deliver.</p>
        <NuxtLink to="/how-it-works/" class="mt-6 inline-flex items-center gap-2 font-bold text-deep">How it works <Icon name="arrow" :size="18" /></NuxtLink>
      </div>
    </section>

    <section class="bg-mist">
      <div class="wrap py-14 sm:py-16">
        <h2 class="text-3xl">How we do business</h2>
        <ul class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <li v-for="v in values" :key="v.title" class="rounded-3xl bg-white p-6">
            <h3 class="text-xl">{{ v.title }}</h3>
            <p class="mt-2 text-ink-soft">{{ v.text }}</p>
          </li>
        </ul>
      </div>
    </section>

    <CtaBand />
  </div>
</template>
