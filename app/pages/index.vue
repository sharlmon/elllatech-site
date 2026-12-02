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

const band = ['Laundry', 'Carpet wash', 'M-Pesa', 'Banking agent', 'Repairs', 'Accessories', 'Websites', 'Business tools']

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
    <section class="hero hero-home">
      <div class="wrap grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_1fr] lg:py-24">
        <div>
          <p class="rise inline-flex items-center gap-2 rounded-full border border-lavender/30 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-lavender">
            <span class="h-2 w-2 rounded-full bg-horizon" aria-hidden="true" /> Based in Kenya
          </p>
          <h1 class="rise mt-6 text-[2.9rem] !font-extrabold !leading-[1.02] sm:text-7xl lg:text-[4.9rem]" style="--d: 80ms">
            Four services.
            <span class="grad block">One name you can rely on.</span>
          </h1>
          <p class="rise mt-6 max-w-xl text-lg text-lavender sm:text-xl" style="--d: 180ms">
            Laundry and carpet wash, M-Pesa and banking agent services, ICT accessories and repair, and digital solutions for your business.
          </p>
          <div class="rise mt-9 flex flex-col gap-3 sm:flex-row" style="--d: 280ms">
            <NuxtLink to="/quote/" class="btn btn-primary !px-7 !py-3.5 text-lg">Get a quote <Icon name="arrow" :size="20" /></NuxtLink>
            <a href="#services" class="btn btn-outline !px-7 !py-3.5 text-lg">See our services</a>
          </div>
          <NuxtLink to="/sw/" lang="sw" hreflang="sw" class="rise mt-6 inline-block font-semibold text-white underline decoration-horizon decoration-2 underline-offset-4" style="--d: 340ms">Soma kwa Kiswahili</NuxtLink>
        </div>
        <div class="rise flex justify-center lg:justify-end" style="--d: 200ms">
          <div class="glow w-full max-w-xl lg:max-w-[38rem]"><TileMosaic /></div>
        </div>
      </div>
    </section>

    <!-- Moving band of what we do -->
    <div class="marquee bg-horizon py-4 text-night" aria-hidden="true">
      <div class="marquee-track">
        <ul v-for="n in 2" :key="n" class="flex shrink-0 items-center">
          <li v-for="w in band" :key="w" class="flex items-center gap-8 pr-8 text-xl font-extrabold uppercase tracking-wide sm:text-2xl">
            {{ w }} <span class="h-3 w-3 rounded-tr-full bg-night" />
          </li>
        </ul>
      </div>
    </div>

    <!-- Quick finder -->
    <section class="wrap pt-12 sm:pt-16">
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

    <!-- Services -->
    <section id="services" class="wrap py-16 sm:py-24">
      <p class="eyebrow">What we do</p>
      <h2 class="mt-3 max-w-3xl text-4xl !font-extrabold sm:text-6xl">One business, four lines of work</h2>
      <div class="mt-10 grid gap-5 lg:grid-cols-12">
        <NuxtLink
          v-for="(s, i) in SERVICES"
          :key="s.slug"
          v-reveal="(i % 2) * 90"
          :to="`/services/${s.slug}/`"
          class="group relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-[2rem] bg-night sm:min-h-[26rem]"
          :class="[i === 0 || i === 3 ? 'lg:col-span-7' : 'lg:col-span-5', i === 1 ? 'rounded-tr-[7rem]' : '', i === 2 ? 'rounded-bl-[7rem]' : '']"
        >
          <Photo :name="s.photo2" sizes="(min-width: 1024px) 55vw, 100vw" class="absolute inset-0 -z-20 transition duration-700 group-hover:scale-105" />
          <!-- The first photo has its subject on the left, so its words sit on the right. -->
          <div class="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/45 to-transparent" :class="i === 0 ? 'lg:bg-gradient-to-l lg:via-night/55' : ''" />
          <div class="flex flex-col items-start p-7 sm:p-9" :class="[i === 2 ? 'lg:pl-20' : '', i === 0 ? 'lg:ml-auto lg:max-w-[22rem] lg:items-end lg:text-right' : '']">
            <span class="flex h-14 w-14 items-center justify-center rounded-2xl" :class="s.tile === 'tr' ? 'bg-horizon text-night' : s.tile === 'bl' ? 'bg-white text-night' : 'bg-soft text-night'"><Icon :name="s.icon" :size="28" /></span>
            <h3 class="mt-4 !text-white text-3xl sm:text-4xl">{{ s.name }}</h3>
            <p class="mt-2 max-w-md text-lavender">{{ s.summary }}</p>
            <span class="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-bold text-night transition group-hover:bg-horizon">Learn more <Icon name="arrow" :size="18" class="transition group-hover:translate-x-1" /></span>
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
    <section class="hero">
      <div class="wrap grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div v-reveal class="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[2rem] rounded-tr-[9rem] ring-8 ring-white/5">
          <Photo name="notes-2" sizes="(min-width: 1024px) 35vw, 100vw" />
        </div>
        <div>
          <p class="eyebrow">How we work</p>
          <h2 class="mt-3 max-w-2xl text-4xl !font-extrabold sm:text-6xl">Simple, honest and friendly</h2>
          <ol class="mt-10 divide-y divide-white/15 border-y border-white/15">
            <li v-for="(p, i) in promises" :key="p.title" v-reveal="i * 90" class="flex gap-6 py-6">
              <span class="text-4xl font-extrabold text-horizon sm:text-5xl">0{{ i + 1 }}</span>
              <div>
                <h3 class="!text-white text-2xl">{{ p.title }}</h3>
                <p class="mt-1 text-lavender">{{ p.text }}</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <!-- Steps -->
    <section class="wrap py-14 sm:py-20">
      <p class="eyebrow">Getting started</p>
      <h2 class="mt-3 max-w-3xl text-4xl !font-extrabold sm:text-6xl">Three steps from message to done</h2>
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
        <h2 class="mt-3 text-4xl !font-extrabold sm:text-6xl">Good to know</h2>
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
