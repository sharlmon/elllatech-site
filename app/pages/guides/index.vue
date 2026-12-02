<script setup lang="ts">
import { GUIDES } from '~/data/guides'

usePageSeo('Guides', 'Practical guides from ELLLATECH: looking after carpets, staying safe with mobile money, repairing or replacing a device, and getting your business online.')
const [featured, ...rest] = GUIDES
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap py-12 sm:py-16">
        <p class="eyebrow">Guides</p>
        <h1 class="mt-2 max-w-3xl text-4xl sm:text-5xl">Helpful advice, in plain language</h1>
        <p class="mt-4 max-w-2xl text-lg text-ink-soft">Short, practical guides to help you look after your carpets, stay safe with mobile money, decide on repairs, and get your business online.</p>
        <NuxtLink to="/glossary/" class="btn btn-outline mt-6">Look up a word in the glossary</NuxtLink>
      </div>
    </section>

    <section class="wrap py-12 sm:py-16">
      <NuxtLink v-if="featured" :to="`/guides/${featured.slug}/`" class="card group grid overflow-hidden transition hover:border-soft hover:shadow-xl hover:shadow-deep/10 lg:grid-cols-2">
        <div class="relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-80"><Photo :name="featured.photo" class="transition duration-500 group-hover:scale-105" sizes="(min-width: 1024px) 50vw, 100vw" /></div>
        <div class="flex flex-col justify-center p-6 sm:p-10">
          <p class="eyebrow">Latest guide · {{ featured.minutes }} min read</p>
          <h2 class="mt-2 text-3xl">{{ featured.title }}</h2>
          <p class="mt-3 text-ink-soft">{{ featured.summary }}</p>
          <span class="mt-5 inline-flex items-center gap-2 font-bold text-deep">Read the guide <Icon name="arrow" :size="18" class="transition group-hover:translate-x-1" /></span>
        </div>
      </NuxtLink>

      <div class="mt-6 grid gap-6 md:grid-cols-3">
        <NuxtLink v-for="(g, i) in rest" :key="g.slug" v-reveal="i * 90" :to="`/guides/${g.slug}/`" class="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:border-soft hover:shadow-xl hover:shadow-deep/10">
          <div class="aspect-[16/10] overflow-hidden"><Photo :name="g.photo" class="transition duration-500 group-hover:scale-105" sizes="(min-width: 768px) 33vw, 100vw" /></div>
          <div class="flex flex-1 flex-col p-6">
            <p class="text-sm font-semibold text-purple">{{ g.minutes }} min read</p>
            <h2 class="mt-1 text-xl">{{ g.title }}</h2>
            <p class="mt-2 flex-1 text-ink-soft">{{ g.summary }}</p>
            <span class="mt-4 inline-flex items-center gap-2 font-bold text-deep">Read <Icon name="arrow" :size="18" class="transition group-hover:translate-x-1" /></span>
          </div>
        </NuxtLink>
      </div>
    </section>

    <CtaBand title="Need a hand?" text="Send us a message about what you need and we will reply with the details and a clear price." />
  </div>
</template>
