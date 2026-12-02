<script setup lang="ts">
import { SERVICES } from '~/data/services'

usePageSeo('How pricing works', 'How ELLLATECH prices its work: you always get a clear price before we start. What affects the price of laundry, fintech services, ICT repairs and digital solutions.')

// What moves the price, for each service. No amounts are stated here on purpose.
const factors: Record<string, string[]> = {
  laundry: ['What the item is: carpet, rug, bedding or everyday laundry', 'The size of the item, or how much there is', 'How heavily soiled it is and whether there are stains'],
  fintech: ['Which service you need', 'Any charges that apply to that service are set by the provider; we tell you what applies before you confirm'],
  ict: ['What the item is and what is wrong with it', 'Whether parts are needed, and which', 'For accessories: the product you choose'],
  digital: ['What you want to build and how many pages or features it needs', 'Whether you already have text, photos and a logo', 'How quickly you need it']
}
const faq = [
  { question: 'Will I know the price before you start?', answer: 'Yes. We give you a clear price before any work begins, and you decide whether to go ahead.' },
  { question: 'Why is there no price list?', answer: 'Most of our work depends on the item, its size or what you need, so a single list would not be accurate. Send us a message and we will give you the exact price.' },
  { question: 'How do I ask for a price?', answer: 'Use the quote page: choose a service, describe what you need and send us the message it writes for you.' }
]
useJsonLd('faq', faqData(faq))
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2">
        <div>
          <p class="eyebrow">Pricing</p>
          <h1 class="mt-2 text-4xl sm:text-5xl">A clear price before we start</h1>
          <p class="mt-4 max-w-xl text-lg text-ink-soft">Every job is a little different, so we price each one for you, in plain words, before any work begins. No surprises.</p>
          <NuxtLink to="/quote/" class="btn btn-primary mt-8">Ask for a price <Icon name="arrow" :size="18" /></NuxtLink>
        </div>
        <div class="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-xl shadow-deep/15">
          <Photo name="step-confirm" priority sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
      </div>
    </section>

    <section class="wrap py-14 sm:py-20">
      <p class="eyebrow">What affects the price</p>
      <h2 class="mt-2 max-w-2xl text-3xl sm:text-4xl">What we look at, service by service</h2>
      <div class="mt-9 grid gap-5 md:grid-cols-2">
        <article v-for="(s, i) in SERVICES" :key="s.slug" v-reveal="(i % 2) * 90" class="card p-6 sm:p-8">
          <div class="flex items-center gap-3">
            <span class="flex h-12 w-12 items-center justify-center rounded-2xl" :class="s.tile === 'tr' ? 'bg-horizon text-night' : s.tile === 'bl' ? 'bg-deep text-white' : 'bg-soft text-night'"><Icon :name="s.icon" :size="26" /></span>
            <h3 class="text-xl sm:text-2xl">{{ s.name }}</h3>
          </div>
          <ul class="mt-5 space-y-3">
            <li v-for="f in factors[s.slug]" :key="f" class="flex gap-3">
              <span class="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lavender text-night"><Icon name="check" :size="15" /></span>
              <span class="text-ink-soft">{{ f }}</span>
            </li>
          </ul>
          <NuxtLink :to="`/quote/?service=${s.slug}`" class="mt-6 inline-flex items-center gap-2 font-bold text-deep">Ask for a price <Icon name="arrow" :size="18" /></NuxtLink>
        </article>
      </div>
    </section>

    <section class="bg-mist">
      <div class="wrap grid items-start gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_1fr]">
        <div>
          <p class="eyebrow">Our promise</p>
          <h2 class="mt-2 text-3xl sm:text-4xl">Three things you can count on</h2>
          <ol class="mt-8 space-y-5">
            <li class="flex gap-4"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-deep font-bold text-white">1</span><span><strong class="text-night">You know the price first.</strong> <span class="text-ink-soft">We tell you before we start.</span></span></li>
            <li class="flex gap-4"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-deep font-bold text-white">2</span><span><strong class="text-night">You decide.</strong> <span class="text-ink-soft">If the price does not suit you, say so. There is no pressure.</span></span></li>
            <li class="flex gap-4"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-deep font-bold text-white">3</span><span><strong class="text-night">We keep it simple.</strong> <span class="text-ink-soft">Plain words, and we explain anything you are not sure about.</span></span></li>
          </ol>
        </div>
        <div>
          <h2 class="text-2xl sm:text-3xl">Questions about pricing</h2>
          <div class="mt-6"><FaqList :items="faq" /></div>
        </div>
      </div>
    </section>

    <CtaBand title="Ready for a price?" text="Tell us what you need and we will reply with a clear price." />
  </div>
</template>
