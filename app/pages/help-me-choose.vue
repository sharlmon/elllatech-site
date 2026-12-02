<script setup lang="ts">
import { SERVICES } from '~/data/services'
import { offeringsFor, type Offering } from '~/data/offerings'
import { GUIDES } from '~/data/guides'

usePageSeo('Help me choose', 'Not sure which ELLLATECH service you need? Answer two quick questions and we will point you to the right page.')

const serviceSlug = ref('')
const choice = ref<Offering | null>(null)
useAddressValue('need', value => {
  if (SERVICES.some(s => s.slug === value)) serviceSlug.value = value
})
const service = computed(() => SERVICES.find(s => s.slug === serviceSlug.value))
const options = computed(() => (service.value ? offeringsFor(service.value.slug) : []))
const guide = computed(() => GUIDES.find(g => g.service === serviceSlug.value))
const step = computed(() => (choice.value ? 3 : service.value ? 2 : 1))

function pickService(slug: string) {
  serviceSlug.value = slug
  choice.value = null
}
function restart() {
  serviceSlug.value = ''
  choice.value = null
}
const needs: Record<string, string> = {
  laundry: 'Something needs washing',
  fintech: 'I need a money service',
  ict: 'A device or accessory',
  digital: 'Help with my business online'
}
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap py-12 sm:py-16">
        <p class="eyebrow">Help me choose</p>
        <h1 class="mt-2 text-4xl sm:text-5xl">Two quick questions</h1>
        <p class="mt-4 max-w-2xl text-lg text-ink-soft">Tell us roughly what you need and we will point you to the right place.</p>
      </div>
    </section>

    <section class="wrap py-12 sm:py-16">
      <div class="flex items-center gap-2" aria-hidden="true">
        <span v-for="n in 3" :key="n" class="h-2 flex-1 rounded-full transition-colors" :class="n <= step ? 'bg-deep' : 'bg-line'" />
      </div>

      <div v-if="step === 1" class="mt-8">
        <h2 class="text-2xl sm:text-3xl">1. What do you need?</h2>
        <div class="mt-6 grid gap-4 sm:grid-cols-2">
          <button v-for="s in SERVICES" :key="s.slug" type="button" class="card group flex items-center gap-4 p-5 text-left transition hover:-translate-y-0.5 hover:border-soft hover:shadow-lg hover:shadow-deep/10" @click="pickService(s.slug)">
            <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl" :class="s.tile === 'tr' ? 'bg-horizon text-night' : s.tile === 'bl' ? 'bg-deep text-white' : 'bg-soft text-night'"><Icon :name="s.icon" :size="28" /></span>
            <span><span class="block text-xl font-bold text-night">{{ needs[s.slug] }}</span><span class="block text-ink-soft">{{ s.name }}</span></span>
          </button>
        </div>
      </div>

      <div v-else-if="step === 2 && service" class="mt-8">
        <button type="button" class="font-semibold text-purple hover:text-deep" @click="restart">&larr; Start again</button>
        <h2 class="mt-3 text-2xl sm:text-3xl">2. Which is closer?</h2>
        <div class="mt-6 grid gap-5 md:grid-cols-2">
          <button v-for="o in options" :key="o.slug" type="button" class="card group overflow-hidden text-left transition hover:-translate-y-0.5 hover:border-soft hover:shadow-lg hover:shadow-deep/10" @click="choice = o">
            <span class="block aspect-[16/9] overflow-hidden"><Photo :name="o.photo" sizes="(min-width: 768px) 50vw, 100vw" /></span>
            <span class="block p-5"><span class="block text-xl font-bold text-night">{{ o.title }}</span><span class="mt-1 block text-ink-soft">{{ o.summary }}</span></span>
          </button>
        </div>
      </div>

      <div v-else-if="choice && service" class="mt-8" aria-live="polite">
        <button type="button" class="font-semibold text-purple hover:text-deep" @click="choice = null">&larr; Back</button>
        <div class="mt-4 grid overflow-hidden rounded-[2rem] bg-night text-white lg:grid-cols-2">
          <div class="relative min-h-64"><Photo :name="choice.photo" class="absolute inset-0" /></div>
          <div class="p-7 sm:p-10">
            <p class="eyebrow !text-horizon">We suggest</p>
            <h2 class="mt-2 !text-white text-3xl">{{ choice.title }}</h2>
            <p class="mt-3 text-lavender">{{ choice.intro }}</p>
            <div class="mt-7 flex flex-col gap-3 sm:flex-row">
              <NuxtLink :to="`/services/${service.slug}/${choice.slug}/`" class="btn btn-light">See details <Icon name="arrow" :size="18" /></NuxtLink>
              <NuxtLink :to="`/quote/?service=${service.slug}`" class="btn border-2 border-lavender text-white hover:bg-deep">Get a quote</NuxtLink>
            </div>
            <p v-if="guide" class="mt-6 text-sm text-lavender">Worth reading: <NuxtLink :to="`/guides/${guide.slug}/`" class="font-bold text-white underline">{{ guide.title }}</NuxtLink></p>
          </div>
        </div>
        <button type="button" class="btn btn-outline mt-6" @click="restart">Start again</button>
      </div>
    </section>
  </div>
</template>
