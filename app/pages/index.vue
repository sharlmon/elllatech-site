<script setup lang="ts">
import { SERVICES } from '~/data/services'
import { GUIDES } from '~/data/guides'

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


const steps = [
  { title: 'Message us', text: 'Tell us which service you need and what it involves.', photo: 'step-message-2' as const },
  { title: 'We confirm', text: 'You get the details and a clear price before we start.', photo: 'fintech-4' as const },
  { title: 'We deliver', text: 'We do the work and let you know when it is done.', photo: 'step-deliver' as const }
]
</script>

<template>
  <div>
    <!-- Hero: the counter question, answered by the four everyday services. The only navy header. -->
    <section class="hero-dark">
      <div class="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-20">
        <div>
          <p class="font-bold text-horizon">ELLLATECH Horizon Limited</p>
          <h1 class="mt-3 text-[2.6rem] !font-extrabold !leading-[1.05] sm:text-6xl">What do you need today?</h1>
          <p lang="sw" class="mt-2 text-xl text-lavender">Unahitaji nini leo?</p>
          <p class="mt-5 max-w-lg text-lg text-lavender">
            M-Pesa and banking at our counter, phone accessories and repairs, carpet wash and laundry, and digital tools for your business. One shop, people you know.
          </p>
          <p class="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
            <NuxtLink to="/help-me-choose/" class="text-white underline decoration-horizon decoration-2 underline-offset-4">Help me choose</NuxtLink>
            <NuxtLink to="/sw/" lang="sw" hreflang="sw" class="text-white underline decoration-horizon decoration-2 underline-offset-4">Soma kwa Kiswahili</NuxtLink>
          </p>
        </div>
        <HubChoices dark />
      </div>
    </section>

    <!-- Services -->
    <section id="services" class="wrap py-16 sm:py-24">
      <p class="eyebrow">What we do</p>
      <h2 class="mt-3 max-w-3xl text-3xl !font-extrabold sm:text-5xl">One business, four lines of work</h2>
      <div class="mt-10 grid gap-5 lg:grid-cols-12">
        <NuxtLink
          v-for="(s, i) in SERVICES"
          :key="s.slug"
         
          :to="`/services/${s.slug}/`"
          class="group relative isolate flex min-h-[20rem] flex-col justify-end overflow-hidden rounded-3xl bg-night transition active:scale-[0.99] sm:min-h-[24rem]"
          :class="i === 0 || i === 3 ? 'lg:col-span-7' : 'lg:col-span-5'"
        >
          <Photo :name="s.photo2" sizes="(min-width: 1024px) 55vw, 100vw" class="absolute inset-0 -z-20" />
          <!-- The first photo has its subject on the left, so its words sit on the right. -->
          <div class="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/45 to-transparent" :class="i === 0 ? 'lg:bg-gradient-to-l lg:via-night/55' : ''" />
          <div class="flex flex-col items-start p-7 sm:p-9" :class="i === 0 ? 'lg:ml-auto lg:max-w-[22rem] lg:items-end lg:text-right' : ''">
            <span class="flex h-14 w-14 items-center justify-center rounded-2xl" :class="s.tile === 'tr' ? 'bg-horizon text-night' : s.tile === 'bl' ? 'bg-white text-night' : 'bg-soft text-night'"><Icon :name="s.icon" :size="28" /></span>
            <h3 class="mt-4 !text-white text-3xl sm:text-4xl">{{ s.name }}</h3>
            <p class="mt-2 max-w-md text-lavender">{{ s.summary }}</p>
            <span class="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-bold text-night transition group-hover:bg-mist">Learn more <Icon name="arrow" :size="18" /></span>
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- For business -->
    <section class="wrap pb-14 sm:pb-20">
      <div class="grid overflow-hidden rounded-3xl bg-night text-white lg:grid-cols-2">
        <div class="relative min-h-64 lg:min-h-96">
          <Photo name="digital-2" class="absolute inset-0" sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
        <div class="p-8 sm:p-12">
          <p class="eyebrow !text-horizon">For businesses</p>
          <h2 class="mt-2 !text-white text-3xl sm:text-4xl">Move your business online, step by step</h2>
          <p class="mt-4 text-lavender">Websites, simple business tools, and moving paper and spreadsheet work to digital, explained in plain language and delivered in steps you can see.</p>
          <NuxtLink to="/for-business/" class="btn btn-light mt-7">See how we help <Icon name="arrow" :size="18" /></NuxtLink>
        </div>
      </div>
    </section>

    <!-- Steps -->
    <section class="wrap py-14 sm:py-20">
      <p class="eyebrow">Getting started</p>
      <h2 class="mt-3 max-w-3xl text-3xl !font-extrabold sm:text-5xl">Three steps from message to done</h2>
      <ol class="mt-9 grid gap-5 md:grid-cols-3">
        <li v-for="(s, i) in steps" :key="s.title" class="card overflow-hidden">
          <div class="aspect-[16/10] overflow-hidden"><Photo :name="s.photo" sizes="(min-width: 768px) 33vw, 100vw" /></div>
          <div class="p-6">
            <span class="flex h-11 w-11 items-center justify-center rounded-full bg-deep text-lg font-bold text-white">{{ i + 1 }}</span>
            <h3 class="mt-4 text-xl">{{ s.title }}</h3>
            <p class="mt-2 text-ink-soft">{{ s.text }}</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- Guides -->
    <section class="bg-grouped">
      <div class="wrap py-14 sm:py-20">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="eyebrow">Guides</p>
            <h2 class="mt-2 max-w-2xl text-3xl sm:text-4xl">Helpful advice, in plain language</h2>
          </div>
          <NuxtLink to="/guides/" class="inline-flex items-center gap-2 font-bold text-deep">All guides <Icon name="arrow" :size="18" /></NuxtLink>
        </div>
        <div class="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <NuxtLink v-for="(g, i) in GUIDES.slice(0, 4)" :key="g.slug" :to="`/guides/${g.slug}/`" class="card group flex flex-col overflow-hidden transition hover:border-soft active:scale-[0.99]">
            <div class="aspect-[16/10] overflow-hidden"><Photo :name="g.photo" sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw" /></div>
            <div class="flex flex-1 flex-col p-5">
              <p class="text-sm font-semibold text-purple">{{ g.minutes }} min read</p>
              <h3 class="mt-1 text-lg">{{ g.title }}</h3>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="wrap grid items-start gap-10 pb-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
      <div>
        <p class="eyebrow">Questions</p>
        <h2 class="mt-3 text-3xl !font-extrabold sm:text-5xl">Good to know</h2>
        <div class="mt-8"><FaqList :items="faq" /></div>
        <NuxtLink to="/faq/" class="mt-5 inline-flex items-center gap-2 font-bold text-deep">All questions <Icon name="arrow" :size="18" /></NuxtLink>
      </div>
      <div class="relative hidden aspect-[4/5] overflow-hidden rounded-3xl lg:block">
        <Photo name="home-1" sizes="30vw" />
      </div>
    </section>

    <CtaBand />
  </div>
</template>
