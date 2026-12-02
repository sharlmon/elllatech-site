<script setup lang="ts">
usePageSeo('For business', 'Digital solutions for businesses: websites, business tools and moving paper work online, plus ICT accessories and repair. ELLLATECH explains everything in plain language.')

const digital = [
  { title: 'Websites and online presence', text: 'A clear, fast website that tells customers what you do and how to reach you.' },
  { title: 'Business tools and systems', text: 'Simple tools for the work you repeat every day, built around how your business runs.' },
  { title: 'From paper to digital', text: 'Move records, orders and spreadsheets into systems that are easier to search, share and back up.' }
]
const approach = [
  { title: 'We start by listening', text: 'We learn how you work today and where time or money is lost.' },
  { title: 'A plan in plain language', text: 'You get what we will build, in what order, and what it costs, before any work begins.' },
  { title: 'Delivered in steps', text: 'You see progress as it happens and can change direction early.' },
  { title: 'You are never left guessing', text: 'We explain what we have done and how to use it.' }
]
useJsonLd('service', {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Digital solutions for businesses',
  provider: { '@type': 'Organization', name: 'ELLLATECH Horizon Limited' },
  areaServed: 'KE'
})
</script>

<template>
  <div>
    <section class="bg-mist">
      <div class="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2">
        <div>
          <p class="eyebrow">For business</p>
          <h1 class="mt-2 text-4xl sm:text-5xl">Run your business with simple digital tools</h1>
          <p class="mt-4 max-w-xl text-lg text-ink-soft">We help businesses move their work online and keep their equipment working, and we explain everything in plain language.</p>
          <div class="mt-8 flex flex-col gap-3 sm:flex-row">
            <NuxtLink to="/quote/?service=digital" class="btn btn-primary">Talk to us <Icon name="arrow" :size="18" /></NuxtLink>
            <NuxtLink to="/services/digital/" class="btn btn-outline">About digital solutions</NuxtLink>
          </div>
        </div>
        <div class="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-xl shadow-deep/15">
          <Photo name="digital-1" priority sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
      </div>
    </section>

    <section class="wrap py-14 sm:py-20">
      <p class="eyebrow">Digital solutions</p>
      <h2 class="mt-2 max-w-2xl text-3xl sm:text-4xl">What we can build with you</h2>
      <ul class="mt-8 grid gap-5 md:grid-cols-3">
        <li v-for="(d, i) in digital" :key="d.title" v-reveal="i * 90" class="card p-6">
          <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-soft text-night"><Icon name="digital" :size="26" /></span>
          <h3 class="mt-4 text-xl">{{ d.title }}</h3>
          <p class="mt-2 text-ink-soft">{{ d.text }}</p>
        </li>
      </ul>
    </section>

    <section class="bg-mist">
      <div class="wrap grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
        <div v-reveal class="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[2rem] rounded-tr-[8rem]"><Photo name="notes-1" sizes="(min-width: 1024px) 35vw, 100vw" /></div>
        <div>
          <p class="eyebrow">Our approach</p>
          <h2 class="mt-2 text-3xl sm:text-4xl">Plain language, clear steps</h2>
          <ul class="mt-6 space-y-4">
            <li v-for="a in approach" :key="a.title" class="flex gap-3">
              <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-deep text-white"><Icon name="check" :size="17" /></span>
              <span><strong class="text-night">{{ a.title }}.</strong> <span class="text-ink-soft">{{ a.text }}</span></span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="wrap grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
      <div>
        <p class="eyebrow">Equipment</p>
        <h2 class="mt-2 text-3xl sm:text-4xl">Keep your office equipment working</h2>
        <p class="mt-4 text-lg text-ink-soft">We supply ICT accessories and repair equipment when it stops working, and we tell you the likely cost before we start.</p>
        <NuxtLink to="/services/ict/" class="mt-6 inline-flex items-center gap-2 font-bold text-deep">ICT accessories and repair <Icon name="arrow" :size="18" /></NuxtLink>
      </div>
      <div v-reveal class="relative aspect-[4/3] overflow-hidden rounded-[2rem]"><Photo name="ict-2" /></div>
    </section>

    <CtaBand title="Let us talk about your business" text="Tell us how you work today and what you would like to improve. We will reply with a simple plan." message="Hello ELLLATECH, I would like to talk about digital solutions for my business." />
  </div>
</template>
