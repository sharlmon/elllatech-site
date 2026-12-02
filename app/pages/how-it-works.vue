<script setup lang="ts">
import { SERVICES } from '~/data/services'

usePageSeo('How it works', 'How ELLLATECH works: message us, get a clear price, and we do the work. The steps for each of our four services.')

const general = [
  { title: 'Message us', text: 'Tell us which service you need and what it involves. The quote page can write the message for you.', photo: 'step-message' as const },
  { title: 'We confirm', text: 'You get the details and a clear price before we start. You decide whether to go ahead.', photo: 'step-confirm' as const },
  { title: 'We deliver', text: 'We do the work and let you know when it is done. If something is not right, tell us and we will put it right.', photo: 'step-deliver' as const }
]
</script>

<template>
  <div>
    <section class="bg-mist">
      <div class="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2">
        <div>
          <p class="eyebrow">How it works</p>
          <h1 class="mt-2 text-4xl sm:text-5xl">Clear from the first message</h1>
          <p class="mt-4 max-w-xl text-lg text-ink-soft">Whatever you need, the way we work is the same: simple, honest and friendly. You always know the price before we start.</p>
          <NuxtLink to="/quote/" class="btn btn-primary mt-8">Get a quote <Icon name="arrow" :size="18" /></NuxtLink>
        </div>
        <div class="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-xl shadow-deep/15">
          <Photo name="fintech-2" priority sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
      </div>
    </section>

    <section class="wrap py-14 sm:py-20">
      <h2 class="text-3xl sm:text-4xl">Three steps, every time</h2>
      <ol class="mt-8 grid gap-5 md:grid-cols-3">
        <li v-for="(s, i) in general" :key="s.title" v-reveal="i * 90" class="card overflow-hidden">
          <div class="aspect-[16/10] overflow-hidden"><Photo :name="s.photo" sizes="(min-width: 768px) 33vw, 100vw" /></div>
          <div class="p-6">
            <span class="flex h-11 w-11 items-center justify-center rounded-full bg-deep text-lg font-bold text-white">{{ i + 1 }}</span>
            <h3 class="mt-4 text-xl">{{ s.title }}</h3>
            <p class="mt-2 text-ink-soft">{{ s.text }}</p>
          </div>
        </li>
      </ol>
    </section>

    <section class="bg-mist">
      <div class="wrap py-14 sm:py-20">
        <h2 class="text-3xl sm:text-4xl">What it looks like for each service</h2>
        <div class="mt-8 grid gap-6 md:grid-cols-2">
          <article v-for="s in SERVICES" :key="s.slug" v-reveal class="overflow-hidden rounded-3xl bg-white shadow-sm shadow-deep/5">
            <div class="aspect-[16/8] overflow-hidden"><Photo :name="s.photo" sizes="(min-width: 768px) 50vw, 100vw" /></div>
            <div class="p-6">
              <h3 class="text-2xl">{{ s.name }}</h3>
              <ol class="mt-4 space-y-3">
                <li v-for="(st, i) in s.steps" :key="st.title" class="flex gap-3">
                  <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lavender text-sm font-bold text-night">{{ i + 1 }}</span>
                  <span><strong class="text-night">{{ st.title }}.</strong> <span class="text-ink-soft">{{ st.text }}</span></span>
                </li>
              </ol>
              <NuxtLink :to="`/services/${s.slug}/`" class="mt-5 inline-flex items-center gap-2 font-bold text-deep">More about this service <Icon name="arrow" :size="18" /></NuxtLink>
            </div>
          </article>
        </div>
      </div>
    </section>

    <CtaBand />
  </div>
</template>
