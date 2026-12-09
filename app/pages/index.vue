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
  { title: 'Message us', text: 'Tell us which service you need and what it involves.' },
  { title: 'We confirm', text: 'You get the details and a clear price before we start.' },
  { title: 'We deliver', text: 'We do the work and let you know when it is done.' }
]
</script>

<template>
  <div>
    <HomeHero />

    <!-- The four lines of work -->
    <section id="services" class="section">
      <div class="wrap">
        <div class="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p class="eyebrow">What we do</p>
            <h2 class="section-title !max-w-[16ch]">One business, four lines of work</h2>
          </div>
          <p class="max-w-md text-lg leading-relaxed text-ink-soft">Everyday services for the estate and digital work for other businesses, from one counter and one team.</p>
        </div>
        <ServiceIndex />
        <p class="mt-8 flex flex-wrap gap-x-8 gap-y-2 font-semibold">
          <NuxtLink to="/help-me-choose/" class="text-deep underline decoration-soft decoration-2 underline-offset-4">Not sure? Help me choose</NuxtLink>
          <NuxtLink to="/track/" class="text-deep underline decoration-soft decoration-2 underline-offset-4">Track a booking or order</NuxtLink>
        </p>
      </div>
    </section>

    <!-- Steps -->
    <section class="section bg-grouped">
      <div class="wrap">
        <p class="eyebrow">Getting started</p>
        <h2 class="section-title">Three steps from message to done</h2>
        <ol class="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
          <li v-for="(s, i) in steps" :key="s.title" class="border-t border-night/15 pt-6">
            <p class="step-num" aria-hidden="true">0{{ i + 1 }}</p>
            <h3 class="mt-6 text-2xl">{{ s.title }}</h3>
            <p class="mt-3 max-w-xs text-lg leading-relaxed text-ink-soft">{{ s.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <!-- For business -->
    <section class="section">
      <div class="wrap grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <p class="eyebrow">For businesses</p>
          <h2 class="section-title">Move your business online, step by step</h2>
          <p class="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">Websites, simple business tools, and moving paper and spreadsheet work to digital, explained in plain language and delivered in steps you can see.</p>
          <NuxtLink to="/for-business/" class="btn btn-primary mt-9">See how we help <Icon name="arrow-up-right" :size="18" /></NuxtLink>
        </div>
        <ul>
          <li v-for="b in business" :key="b.title" class="flex gap-5 border-t border-line py-7 first:border-t-0 first:pt-0 lg:first:border-t lg:first:pt-7">
            <span class="kpi-icon !h-12 !w-12"><Icon :name="b.icon" :size="24" /></span>
            <div>
              <h3 class="text-xl">{{ b.title }}</h3>
              <p class="mt-2 max-w-md leading-relaxed text-ink-soft">{{ b.text }}</p>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <!-- Guides -->
    <section class="section bg-grouped">
      <div class="wrap">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="eyebrow">Guides</p>
            <h2 class="section-title">Helpful advice, in plain language</h2>
          </div>
          <NuxtLink to="/guides/" class="inline-flex items-center gap-2 font-semibold text-deep">All guides <Icon name="arrow" :size="18" /></NuxtLink>
        </div>
        <div class="mt-12">
          <NuxtLink v-for="(g, i) in GUIDES.slice(0, 4)" :key="g.slug" :to="`/guides/${g.slug}/`" class="rule-row group">
            <span class="flex items-baseline gap-5">
              <span class="hidden font-mono text-sm tracking-widest text-ink-soft sm:inline" aria-hidden="true">0{{ i + 1 }}</span>
              <span class="rule-row__title text-xl font-medium text-night transition sm:text-2xl">{{ g.title }}</span>
            </span>
            <span class="shrink-0 text-sm font-semibold text-purple">{{ g.minutes }} min read</span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="section">
      <div class="wrap">
        <p class="eyebrow">Questions</p>
        <h2 class="section-title">Good to know</h2>
        <div class="mt-10"><FaqList :items="faq" columns /></div>
        <NuxtLink to="/faq/" class="mt-6 inline-flex items-center gap-2 font-semibold text-deep">All questions <Icon name="arrow" :size="18" /></NuxtLink>
      </div>
    </section>

    <CtaBand />
  </div>
</template>
