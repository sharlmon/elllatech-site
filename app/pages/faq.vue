<script setup lang="ts">
import { SERVICES } from '~/data/services'

usePageSeo('Questions', 'Answers to common questions about ELLLATECH: getting a price, our four services, and staying safe with M-Pesa and banking.')

const general = [
  { question: 'How do I get a price?', answer: 'Send us a message or call. Tell us which service you need and what it involves, and we will reply with a clear price before any work begins.' },
  { question: 'Which services do you offer?', answer: 'Four: laundry and carpet wash, fintech services (M-Pesa and mobile banking agent), ICT accessories and repair, and digital solutions for other businesses.' },
  { question: 'Do you work with businesses as well as individuals?', answer: 'Yes. Our digital solutions are built for businesses, and our other services are open to everyone.' },
  { question: 'Will you ever ask for my PIN?', answer: 'No. Never share your M-Pesa or bank PIN with anyone, including us.' }
]

const groups = [
  { id: 'general', title: 'General', items: general },
  ...SERVICES.map(s => ({ id: s.slug, title: s.name, items: s.faq }))
]
useJsonLd('faq', faqData(groups.flatMap(g => g.items)))
</script>

<template>
  <div>
    <section class="bg-mist">
      <div class="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p class="eyebrow">Questions</p>
          <h1 class="mt-2 text-4xl sm:text-5xl">Good to know</h1>
          <p class="mt-4 max-w-2xl text-lg text-ink-soft">Short answers to the things people ask us most. If yours is not here, send us a message.</p>
          <div class="mt-6 flex flex-wrap gap-2">
            <a v-for="g in groups" :key="g.id" :href="`#${g.id}`" class="rounded-full border border-line bg-white px-4 py-2 font-semibold text-deep hover:border-soft">{{ g.title }}</a>
          </div>
        </div>
        <div class="relative aspect-[16/10] overflow-hidden rounded-[2rem] shadow-xl shadow-deep/15">
          <Photo name="laundry-3" priority sizes="(min-width: 1024px) 40vw, 100vw" />
        </div>
      </div>
    </section>

    <section class="wrap space-y-12 py-12 sm:py-16">
      <div v-for="g in groups" :id="g.id" :key="g.id" v-reveal>
        <h2 class="text-2xl sm:text-3xl">{{ g.title }}</h2>
        <div class="mt-5 max-w-3xl"><FaqList :items="g.items" /></div>
      </div>
    </section>

    <CtaBand title="Still have a question?" text="Send us a message and we will answer it." />
  </div>
</template>
