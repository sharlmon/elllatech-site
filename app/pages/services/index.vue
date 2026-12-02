<script setup lang="ts">
import { SERVICES } from '~/data/services'

usePageSeo('Our services', 'Laundry and carpet wash, M-Pesa and banking agent services, ICT accessories and repair, and digital solutions for businesses. See what ELLLATECH offers.')
</script>

<template>
  <div>
    <section class="bg-mist">
      <div class="wrap py-12 sm:py-16">
        <p class="eyebrow">Our services</p>
        <h1 class="mt-2 max-w-3xl text-4xl sm:text-5xl">Four lines of work, one friendly team</h1>
        <p class="mt-4 max-w-2xl text-lg text-ink-soft">Pick the service you need. Each page explains what we offer and how it works, and you can ask for a price at any time.</p>
        <div class="mt-6 flex flex-wrap gap-2">
          <a v-for="s in SERVICES" :key="s.slug" :href="`#${s.slug}`" class="rounded-full border border-line bg-white px-4 py-2 font-semibold text-deep hover:border-soft">{{ s.short }}</a>
        </div>
      </div>
    </section>

    <section class="wrap space-y-16 py-14 sm:space-y-24 sm:py-20">
      <article v-for="(s, i) in SERVICES" :id="s.slug" :key="s.slug" v-reveal class="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div class="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-xl shadow-deep/10" :class="i % 2 ? 'lg:order-2' : ''">
          <Photo :name="s.photo" sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
        <div>
          <span class="flex h-12 w-12 items-center justify-center rounded-2xl" :class="s.tile === 'tr' ? 'bg-horizon text-night' : s.tile === 'bl' ? 'bg-deep text-white' : 'bg-soft text-night'">
            <Icon :name="s.icon" :size="26" />
          </span>
          <h2 class="mt-4 text-3xl sm:text-4xl">{{ s.name }}</h2>
          <p class="mt-3 text-lg text-ink-soft">{{ s.intro }}</p>
          <ul class="mt-5 space-y-2">
            <li v-for="o in s.offers" :key="o" class="flex gap-3">
              <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lavender text-night"><Icon name="check" :size="15" /></span>
              <span>{{ o }}</span>
            </li>
          </ul>
          <div class="mt-7 flex flex-col gap-3 sm:flex-row">
            <NuxtLink :to="`/services/${s.slug}/`" class="btn btn-primary">Learn more <Icon name="arrow" :size="18" /></NuxtLink>
            <NuxtLink :to="`/quote/?service=${s.slug}`" class="btn btn-outline">Get a quote</NuxtLink>
          </div>
        </div>
      </article>
    </section>

    <CtaBand />
  </div>
</template>
