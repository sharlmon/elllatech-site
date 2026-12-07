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


const business = [
  { icon: 'digital', title: 'Websites and online presence', text: 'A clear, fast website that tells customers what you do and how to reach you.' },
  { icon: 'chart', title: 'Business tools and systems', text: 'Simple tools for the work you repeat every day, built around how your business runs.' },
  { icon: 'list', title: 'From paper to digital', text: 'Move records, orders and spreadsheets into systems that are easier to search, share and back up.' }
]

const steps = [
  { title: 'Message us', text: 'Tell us which service you need and what it involves.', photo: 'step-message-2' as const },
  { title: 'We confirm', text: 'You get the details and a clear price before we start.', photo: 'fintech-4' as const },
  { title: 'We deliver', text: 'We do the work and let you know when it is done.', photo: 'step-deliver' as const }
]
</script>

<template>
  <div>
    <HeroSlides />

    <!-- The counter question, answered by the four everyday services, as on the QR page. -->
    <section class="section">
      <div class="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <p class="eyebrow">ELLLATECH Horizon Limited</p>
          <h2 class="section-title">What do you need today?</h2>
          <p lang="sw" class="mt-3 text-xl text-purple">Unahitaji nini leo?</p>
          <p class="mt-5 max-w-lg text-lg leading-relaxed text-ink-soft">
            M-Pesa and banking at our counter, phone accessories and repairs, carpet wash and laundry, and digital tools for your business. One shop, people you know.
          </p>
          <p class="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
            <NuxtLink to="/help-me-choose/" class="text-deep underline decoration-soft decoration-2 underline-offset-4">Help me choose</NuxtLink>
            <NuxtLink to="/track/" class="text-deep underline decoration-soft decoration-2 underline-offset-4">Track a booking or order</NuxtLink>
            <NuxtLink to="/sw/" lang="sw" hreflang="sw" class="text-deep underline decoration-soft decoration-2 underline-offset-4">Soma kwa Kiswahili</NuxtLink>
          </p>
        </div>
        <HubChoices />
      </div>
    </section>

    <!-- Services -->
    <section id="services" class="section bg-grouped">
      <div class="wrap">
        <div class="grid gap-6 lg:grid-cols-2 lg:items-end">
          <div><p class="eyebrow">What we do</p><h2 class="section-title">One business, four lines of work</h2></div>
          <p class="max-w-xl text-lg leading-relaxed text-ink-soft">Everyday services for the estate and digital work for other businesses, all from one counter and one team.</p>
        </div>
        <div class="mt-12 grid gap-5 lg:grid-cols-12">
          <NuxtLink
            v-for="(s, i) in SERVICES"
            :key="s.slug"
            :to="`/services/${s.slug}/`"
            class="group relative isolate flex min-h-[20rem] flex-col justify-end overflow-hidden rounded-3xl bg-night transition active:scale-[0.99] sm:min-h-[24rem]"
            :class="i === 0 || i === 3 ? 'lg:col-span-7' : 'lg:col-span-5'"
          >
            <Photo :name="s.photo2" sizes="(min-width: 1024px) 55vw, 100vw" class="absolute inset-0 -z-20 transition duration-500 group-hover:scale-[1.03]" />
            <!-- The first photo has its subject on the left, so its words sit on the right. -->
            <div class="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/45 to-transparent" :class="i === 0 ? 'lg:bg-gradient-to-l lg:via-night/55' : ''" />
            <div class="flex flex-col items-start p-7 sm:p-9" :class="i === 0 ? 'lg:ml-auto lg:max-w-[22rem] lg:items-end lg:text-right' : ''">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-horizon text-night"><Icon :name="s.icon" :size="24" /></span>
              <h3 class="mt-4 !text-white text-3xl !font-normal sm:text-4xl">{{ s.name }}</h3>
              <p class="mt-2 max-w-md text-lavender">{{ s.summary }}</p>
              <span class="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-night transition group-hover:bg-mist">Learn more <Icon name="arrow-up-right" :size="18" /></span>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Steps -->
    <section class="section">
      <div class="wrap">
        <p class="eyebrow">Getting started</p>
        <h2 class="section-title">Three steps from message to done</h2>
        <ol class="mt-12 grid gap-8 md:grid-cols-3">
          <li v-for="(s, i) in steps" :key="s.title" class="border-t-2 border-deep pt-5">
            <p class="text-sm font-bold tracking-[0.2em] text-purple">0{{ i + 1 }}</p>
            <div class="mt-4 aspect-[16/10] overflow-hidden rounded-2xl"><Photo :name="s.photo" sizes="(min-width: 768px) 33vw, 100vw" /></div>
            <h3 class="mt-5 text-xl">{{ s.title }}</h3>
            <p class="mt-2 leading-relaxed text-ink-soft">{{ s.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <!-- For business: the one navy band. -->
    <section class="section band-dark bg-night text-white">
      <div class="wrap">
        <div class="grid gap-6 lg:grid-cols-2 lg:items-end">
          <div><p class="eyebrow">For businesses</p><h2 class="section-title">Move your business online, step by step</h2></div>
          <p class="max-w-xl text-lg leading-relaxed text-lavender">Websites, simple business tools, and moving paper and spreadsheet work to digital, explained in plain language and delivered in steps you can see.</p>
        </div>
        <div class="mt-12 grid gap-5 md:grid-cols-3">
          <article v-for="b in business" :key="b.title" class="rounded-2xl border border-white/15 bg-white/5 p-6">
            <Icon :name="b.icon" :size="28" class="text-horizon" />
            <h3 class="mt-4 text-lg">{{ b.title }}</h3>
            <p class="mt-2 leading-relaxed text-lavender">{{ b.text }}</p>
          </article>
        </div>
        <NuxtLink to="/for-business/" class="btn btn-accent mt-10">See how we help <Icon name="arrow-up-right" :size="18" /></NuxtLink>
      </div>
    </section>

    <!-- Guides -->
    <section class="section">
      <div class="wrap">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="eyebrow">Guides</p>
            <h2 class="section-title">Helpful advice, in plain language</h2>
          </div>
          <NuxtLink to="/guides/" class="inline-flex items-center gap-2 font-semibold text-deep">All guides <Icon name="arrow" :size="18" /></NuxtLink>
        </div>
        <div class="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <NuxtLink v-for="g in GUIDES.slice(0, 4)" :key="g.slug" :to="`/guides/${g.slug}/`" class="card group flex flex-col overflow-hidden transition hover:border-soft active:scale-[0.99]">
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
    <section class="section pt-0">
      <div class="wrap">
        <p class="eyebrow">Questions</p>
        <h2 class="section-title">Good to know</h2>
        <div class="mt-10"><FaqList :items="faq" columns /></div>
        <NuxtLink to="/faq/" class="mt-6 inline-flex items-center gap-2 font-semibold text-deep">All questions <Icon name="arrow" :size="18" /></NuxtLink>
      </div>
    </section>

    <CtaBand photo="home-1" />
  </div>
</template>
