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

const strip = [
  { icon: 'check', title: 'A clear price first', text: 'You know the cost before we start.' },
  { icon: 'whatsapp', title: 'Easy to reach', text: 'Message us or call, whichever you prefer.' },
  { icon: 'digital', title: 'Plain language', text: 'No jargon, and we explain what we do.' },
  { icon: 'laundry', title: 'Four services', text: 'Laundry, fintech, ICT and digital.' }
]

const promises = [
  { title: 'Plain talk', text: 'We say what we do and what it costs, in words everyone understands.' },
  { title: 'Reliable', text: 'We only promise what we can deliver, and we tell you when.' },
  { title: 'Warm', text: 'Friendly service, never pushy. We greet you by name.' }
]
const steps = [
  { title: 'Message us', text: 'Tell us which service you need and what it involves.', photo: 'step-message-2' as const },
  { title: 'We confirm', text: 'You get the details and a clear price before we start.', photo: 'fintech-4' as const },
  { title: 'We deliver', text: 'We do the work and let you know when it is done.', photo: 'step-deliver' as const }
]
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden bg-mist">
      <span class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-bl-full bg-horizon/25" aria-hidden="true" />
      <span class="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-tr-full bg-lavender/60" aria-hidden="true" />
      <div class="wrap relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:py-20">
        <div>
          <p class="eyebrow rise">ELLLATECH Horizon Limited · Kenya</p>
          <h1 class="rise mt-3 text-[2.5rem] sm:text-6xl" style="--d: 80ms">
            Four everyday services.
            <span class="text-purple">One name you can rely on.</span>
          </h1>
          <p class="rise mt-5 max-w-xl text-lg text-ink-soft" style="--d: 180ms">
            Laundry and carpet wash, M-Pesa and banking agent services, ICT accessories and repair, and digital solutions for your business.
          </p>
          <div class="rise mt-8 flex flex-col gap-3 sm:flex-row" style="--d: 280ms">
            <NuxtLink to="/quote/" class="btn btn-primary">Get a quote <Icon name="arrow" :size="18" /></NuxtLink>
            <a href="#services" class="btn btn-outline">See our services</a>
          </div>
        </div>
        <div class="rise flex justify-center lg:justify-end" style="--d: 200ms">
          <div class="w-full max-w-xl lg:max-w-[38rem]"><TileMosaic /></div>
        </div>
      </div>
    </section>

    <!-- Quick finder -->
    <section class="wrap relative z-10 -mt-6 sm:-mt-9">
      <div class="rounded-[2rem] border border-line bg-white p-5 shadow-xl shadow-deep/10 sm:p-7">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-xl sm:text-2xl">What do you need today?</h2>
          <NuxtLink to="/search/" class="inline-flex items-center gap-2 font-bold text-deep"><Icon name="search" :size="18" /> Search the site</NuxtLink>
        </div>
        <div class="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <NuxtLink v-for="s in SERVICES" :key="s.slug" :to="`/help-me-choose/?need=${s.slug}`" class="group flex flex-col items-start gap-3 rounded-2xl bg-mist p-4 transition hover:-translate-y-0.5 hover:bg-lavender/50 sm:flex-row sm:items-center">
            <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" :class="s.tile === 'tr' ? 'bg-horizon text-night' : s.tile === 'bl' ? 'bg-deep text-white' : 'bg-soft text-night'"><Icon :name="s.icon" :size="23" /></span>
            <span class="font-bold leading-tight text-night">{{ s.short }}</span>
            <Icon name="arrow" :size="18" class="ml-auto hidden text-purple transition group-hover:translate-x-1 sm:block" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Reasons to choose us (from the brand voice: plain, reliable, warm, modern) -->
    <section class="wrap -mt-2 pt-10 sm:pt-14">
      <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <li v-for="(s, i) in strip" :key="s.title" v-reveal="i * 70" class="flex items-start gap-3 rounded-3xl border border-line bg-white p-5">
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-lavender text-night"><Icon :name="s.icon" :size="22" /></span>
          <span><span class="block font-bold text-night">{{ s.title }}</span><span class="block text-sm text-ink-soft">{{ s.text }}</span></span>
        </li>
      </ul>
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
          <div class="relative aspect-[16/10] overflow-hidden bg-mist">
            <Photo :name="s.photo2" sizes="(min-width: 640px) 50vw, 100vw" class="transition duration-500 group-hover:scale-105" />
            <span class="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-2xl shadow-md" :class="s.tile === 'tr' ? 'bg-horizon text-night' : s.tile === 'bl' ? 'bg-deep text-white' : 'bg-soft text-night'">
              <Icon :name="s.icon" :size="24" />
            </span>
          </div>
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

    <!-- For business -->
    <section class="wrap pb-14 sm:pb-20">
      <div v-reveal class="grid overflow-hidden rounded-[2rem] bg-night text-white lg:grid-cols-2">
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

    <!-- How we work -->
    <section class="bg-mist">
      <div class="wrap grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div v-reveal class="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[2rem] rounded-tr-[8rem] shadow-xl shadow-deep/10">
          <Photo name="notes-2" sizes="(min-width: 1024px) 35vw, 100vw" />
        </div>
        <div>
          <p class="eyebrow">How we work</p>
          <h2 class="mt-2 max-w-2xl text-3xl sm:text-4xl">Simple, honest and friendly</h2>
          <ul class="mt-8 space-y-4">
            <li v-for="(p, i) in promises" :key="p.title" v-reveal="i * 90" class="flex gap-4 rounded-3xl bg-white p-5 shadow-sm shadow-deep/5 sm:p-6">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lavender text-night"><Icon name="check" :size="22" /></span>
              <div>
                <h3 class="text-xl">{{ p.title }}</h3>
                <p class="mt-1 text-ink-soft">{{ p.text }}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- Steps -->
    <section class="wrap py-14 sm:py-20">
      <p class="eyebrow">Getting started</p>
      <h2 class="mt-2 max-w-2xl text-3xl sm:text-4xl">Three steps from message to done</h2>
      <ol class="mt-9 grid gap-5 md:grid-cols-3">
        <li v-for="(s, i) in steps" :key="s.title" v-reveal="i * 90" class="card overflow-hidden">
          <div class="aspect-[16/10] overflow-hidden"><Photo :name="s.photo" sizes="(min-width: 768px) 33vw, 100vw" /></div>
          <div class="p-6">
            <span class="flex h-11 w-11 items-center justify-center rounded-full bg-deep text-lg font-bold text-white">{{ i + 1 }}</span>
            <h3 class="mt-4 text-xl">{{ s.title }}</h3>
            <p class="mt-2 text-ink-soft">{{ s.text }}</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- People band -->
    <section class="wrap py-14 sm:py-20">
      <div v-reveal class="relative isolate overflow-hidden rounded-[2rem] rounded-tr-[7rem]">
        <div class="aspect-[4/5] sm:aspect-[16/7]"><Photo name="team-1" sizes="100vw" /></div>
        <div class="absolute inset-0 bg-gradient-to-t from-night/90 via-night/45 to-transparent sm:bg-gradient-to-r" />
        <div class="absolute inset-x-0 bottom-0 p-7 sm:inset-y-0 sm:flex sm:max-w-lg sm:flex-col sm:justify-center sm:p-12">
          <p class="eyebrow !text-horizon">Based in Kenya</p>
          <h2 class="mt-2 !text-white text-3xl sm:text-4xl">Friendly service for homes and businesses</h2>
          <p class="mt-3 text-lavender">Tell us what you need and we will explain it in plain words, with a clear price before we start.</p>
          <div class="mt-6"><NuxtLink to="/about/" class="btn btn-light">About us <Icon name="arrow" :size="18" /></NuxtLink></div>
        </div>
      </div>
    </section>

    <!-- Guides -->
    <section class="bg-mist">
      <div class="wrap py-14 sm:py-20">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="eyebrow">Guides</p>
            <h2 class="mt-2 max-w-2xl text-3xl sm:text-4xl">Helpful advice, in plain language</h2>
          </div>
          <NuxtLink to="/guides/" class="inline-flex items-center gap-2 font-bold text-deep">All guides <Icon name="arrow" :size="18" /></NuxtLink>
        </div>
        <div class="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <NuxtLink v-for="(g, i) in GUIDES.slice(0, 4)" :key="g.slug" v-reveal="i * 70" :to="`/guides/${g.slug}/`" class="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:border-soft hover:shadow-xl hover:shadow-deep/10">
            <div class="aspect-[16/10] overflow-hidden"><Photo :name="g.photo" sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw" class="transition duration-500 group-hover:scale-105" /></div>
            <div class="flex flex-1 flex-col p-5">
              <p class="text-sm font-semibold text-purple">{{ g.minutes }} min read</p>
              <h3 class="mt-1 text-lg">{{ g.title }}</h3>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section v-reveal class="wrap grid items-start gap-10 pb-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
      <div>
        <p class="eyebrow">Questions</p>
        <h2 class="mt-2 text-3xl sm:text-4xl">Good to know</h2>
        <div class="mt-8"><FaqList :items="faq" /></div>
        <NuxtLink to="/faq/" class="mt-5 inline-flex items-center gap-2 font-bold text-deep">All questions <Icon name="arrow" :size="18" /></NuxtLink>
      </div>
      <div class="relative hidden aspect-[4/5] overflow-hidden rounded-[2rem] rounded-bl-[8rem] shadow-xl shadow-deep/10 lg:block">
        <Photo name="home-1" sizes="30vw" />
      </div>
    </section>

    <CtaBand />
  </div>
</template>
