<script setup lang="ts">
import { SERVICES } from '~/data/services'

usePageSeo(
  'ELLLATECH Horizon Limited',
  'Laundry and carpet wash, M-Pesa and banking agent services, ICT accessories and repair, and digital solutions for businesses. One name, four services.'
)

const faq = [
  { question: 'How do I get a price?', answer: 'Send us a message or call. Tell us which service you need and what it involves, and we will reply with a clear price before any work begins.' },
  { question: 'Which services do you offer?', answer: 'Four: laundry and carpet wash, fintech services (M-Pesa and mobile banking agent), ICT accessories and repair, and digital solutions for other businesses.' },
  { question: 'Do you work with businesses as well as individuals?', answer: 'Yes. Our digital solutions are built for businesses, and our other services are open to everyone.' },
  { question: 'Will you ever ask for my PIN?', answer: 'No. Never share your M-Pesa or bank PIN with anyone, including us.' }
]
useJsonLd('faq', faqData(faq))

const promises = [
  { title: 'Plain talk', text: 'We say what we do and what it costs, in words everyone understands.' },
  { title: 'Reliable', text: 'We only promise what we can deliver, and we tell you when.' },
  { title: 'Warm', text: 'Friendly service, never pushy. We greet you by name.' }
]
const steps = [
  { title: 'Message us', text: 'Tell us which service you need and what it involves.' },
  { title: 'We confirm', text: 'You get the details and a clear price before we start.' },
  { title: 'We deliver', text: 'We do the work and let you know when it is done.' }
]
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden bg-mist">
      <span class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-bl-full bg-horizon/25" aria-hidden="true" />
      <span class="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-tr-full bg-lavender/60" aria-hidden="true" />
      <div class="wrap relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <div>
          <p class="eyebrow">ELLLATECH Horizon Limited</p>
          <h1 class="mt-3 text-[2.5rem] sm:text-6xl">
            Four everyday services.
            <span class="text-purple">One name you can rely on.</span>
          </h1>
          <p class="mt-5 max-w-xl text-lg text-ink-soft">
            Laundry and carpet wash, M-Pesa and banking agent services, ICT accessories and repair, and digital solutions for your business.
          </p>
          <div class="mt-8 flex flex-col gap-3 sm:flex-row">
            <NuxtLink to="/quote/" class="btn btn-primary">Get a quote <Icon name="arrow" :size="18" /></NuxtLink>
            <a href="#services" class="btn btn-outline">See our services</a>
          </div>
        </div>
        <div class="float-slow flex justify-center lg:justify-end">
          <QuadTiles />
        </div>
      </div>
    </section>

    <!-- Services -->
    <section id="services" class="wrap py-14 sm:py-20">
      <p class="eyebrow">What we do</p>
      <h2 class="mt-2 max-w-2xl text-3xl sm:text-4xl">One business, four lines of work</h2>
      <div class="mt-9 grid gap-6 sm:grid-cols-2">
        <NuxtLink
          v-for="(s, i) in SERVICES"
          :key="s.slug"
          v-reveal="(i % 2) * 90"
          :to="`/services/${s.slug}/`"
          class="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:border-soft hover:shadow-xl hover:shadow-deep/10"
        >
          <ServiceArt :name="s.icon" class="bg-mist" />
          <div class="flex flex-1 flex-col p-6 sm:p-7">
            <h3 class="text-2xl">{{ s.name }}</h3>
            <p class="mt-2 text-ink-soft">{{ s.summary }}</p>
            <span class="mt-5 inline-flex items-center gap-2 font-bold text-deep">
              Learn more <Icon name="arrow" :size="18" class="transition group-hover:translate-x-1" />
            </span>
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- How we work -->
    <section class="bg-mist">
      <div class="wrap py-14 sm:py-20">
        <p class="eyebrow">How we work</p>
        <h2 class="mt-2 max-w-2xl text-3xl sm:text-4xl">Simple, honest and friendly</h2>
        <ul class="mt-9 grid gap-5 md:grid-cols-3">
          <li v-for="(p, i) in promises" :key="p.title" v-reveal="i * 90" class="rounded-3xl bg-white p-6 shadow-sm shadow-deep/5">
            <span class="flex h-10 w-10 items-center justify-center rounded-full bg-lavender text-night"><Icon name="check" :size="22" /></span>
            <h3 class="mt-4 text-xl">{{ p.title }}</h3>
            <p class="mt-2 text-ink-soft">{{ p.text }}</p>
          </li>
        </ul>
      </div>
    </section>

    <!-- Steps -->
    <section class="wrap py-14 sm:py-20">
      <p class="eyebrow">Getting started</p>
      <h2 class="mt-2 max-w-2xl text-3xl sm:text-4xl">Three steps from message to done</h2>
      <ol class="mt-9 grid gap-5 md:grid-cols-3">
        <li v-for="(s, i) in steps" :key="s.title" v-reveal="i * 90" class="card p-6">
          <span class="flex h-11 w-11 items-center justify-center rounded-full bg-deep text-lg font-bold text-white">{{ i + 1 }}</span>
          <h3 class="mt-4 text-xl">{{ s.title }}</h3>
          <p class="mt-2 text-ink-soft">{{ s.text }}</p>
        </li>
      </ol>
    </section>

    <!-- FAQ -->
    <section v-reveal class="wrap pb-6">
      <p class="eyebrow">Questions</p>
      <h2 class="mt-2 text-3xl sm:text-4xl">Good to know</h2>
      <div class="mt-8 max-w-3xl"><FaqList :items="faq" /></div>
      <NuxtLink to="/faq/" class="mt-5 inline-flex items-center gap-2 font-bold text-deep">All questions <Icon name="arrow" :size="18" /></NuxtLink>
    </section>

    <CtaBand />
  </div>
</template>
