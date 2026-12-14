<script setup lang="ts">
import { serviceBySlug } from '~/data/services'
import { offeringBySlug, offeringsFor } from '~/data/offerings'

const route = useRoute()
const service = serviceBySlug(String(route.params.slug))
const offering = offeringBySlug(String(route.params.slug), String(route.params.offering))
if (!service || !offering) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

const contact = useContact()
const siblings = offeringsFor(service.slug).filter(o => o.slug !== offering.slug)
const message = `Hello ELLLATECH, I would like to ask about: ${offering.title}.`

usePageSeo(offering.title, `${offering.summary} ${offering.intro}`)
useJsonLd('faq', faqData(offering.faq))
useJsonLd('service', {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: offering.title,
  description: offering.summary,
  provider: { '@type': 'Organization', name: 'ELLLATECH Horizon Limited' },
  areaServed: 'KE'
})
</script>

<template>
  <div v-if="service && offering" :data-service="service.slug">
    <section class="hero">
      <div class="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2">
        <div>
          <Breadcrumbs :items="[{ label: 'Services', to: '/services/' }, { label: service.short, to: `/services/${service.slug}/` }, { label: offering.title }]" />
          <h1 class="mt-5 text-4xl sm:text-5xl">{{ offering.title }}</h1>
          <p class="mt-4 max-w-xl text-lg text-ink-soft">{{ offering.intro }}</p>
          <div class="mt-8 flex flex-col gap-3 sm:flex-row">
            <NuxtLink v-if="offering.slug === 'carpet-wash'" to="/book/" class="btn btn-primary">Book a carpet wash</NuxtLink>
            <NuxtLink v-else-if="offering.slug === 'repairs'" to="/book/repair/" class="btn btn-primary">Book a repair</NuxtLink>
            <NuxtLink v-else-if="offering.slug === 'accessories'" to="/shop/" class="btn btn-primary">Open the shop</NuxtLink>
            <NuxtLink v-else-if="service.slug === 'fintech'" to="/contact/" class="btn btn-primary">Visit the counter</NuxtLink>
            <NuxtLink v-else :to="`/quote/?service=${service.slug}`" class="btn btn-primary">Get a quote <Icon name="arrow" :size="18" /></NuxtLink>
            <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(message)" class="btn btn-outline" target="_blank" rel="noopener"><Icon name="whatsapp" :size="20" /> Ask on WhatsApp</a>
          </div>
        </div>
        <div class="relative aspect-[4/3] overflow-hidden rounded-3xl">
          <Photo :name="offering.photo" priority sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
      </div>
    </section>

    <section class="wrap grid gap-6 py-14 sm:py-20 md:grid-cols-2">
      <div class="card p-6 sm:p-8">
        <h2 class="text-2xl">What it includes</h2>
        <ul class="mt-5 space-y-3">
          <li v-for="x in offering.includes" :key="x" class="flex gap-3">
            <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sun-soft text-night"><Icon name="check" :size="17" /></span>
            <span class="text-lg">{{ x }}</span>
          </li>
        </ul>
      </div>
      <div class="rounded-3xl bg-night p-6 text-white sm:p-8">
        <h2 class="!text-white text-2xl">What to tell us</h2>
        <ol class="mt-5 space-y-4">
          <li v-for="(x, i) in offering.tellUs" :key="x" class="flex gap-3">
            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sun font-bold text-night">{{ i + 1 }}</span>
            <span class="text-lg text-lavender">{{ x }}</span>
          </li>
        </ol>
      </div>
    </section>

    <section class="bg-mist">
      <div class="wrap py-14 sm:py-20">
        <h2 class="text-3xl sm:text-4xl">Good to know</h2>
        <ul class="snap-row mt-8 lg:grid lg:grid-cols-3 lg:gap-5">
          <li v-for="(x, i) in offering.goodToKnow" :key="x" class="rounded-3xl bg-white p-6 shadow-sm shadow-deep/5">
            <span class="flex h-10 w-10 items-center justify-center rounded-full bg-soft text-night"><Icon :name="service.icon" :size="22" /></span>
            <p class="mt-4 text-ink-soft">{{ x }}</p>
          </li>
        </ul>
      </div>
    </section>

    <section class="wrap grid items-start gap-10 py-14 sm:py-20 lg:grid-cols-[1.2fr_0.8fr]">
      <div>
        <h2 class="text-3xl">Questions</h2>
        <div class="mt-6"><FaqList :items="offering.faq" /></div>
      </div>
      <aside class="space-y-4">
        <h2 class="text-xl">Related</h2>
        <NuxtLink v-for="o in siblings" :key="o.slug" :to="`/services/${service.slug}/${o.slug}/`" class="card group flex items-center gap-4 overflow-hidden p-3 hover:border-soft">
          <div class="h-20 w-24 shrink-0 overflow-hidden rounded-2xl"><Photo :name="o.photo" sizes="96px" /></div>
          <span><span class="block font-bold text-night">{{ o.title }}</span><span class="block text-sm text-ink-soft">{{ o.summary }}</span></span>
        </NuxtLink>
        <NuxtLink :to="`/services/${service.slug}/`" class="inline-flex items-center gap-2 font-bold text-deep">Back to {{ service.name }} <Icon name="arrow" :size="18" /></NuxtLink>
      </aside>
    </section>

    <CtaBand :message="message" />
  </div>
</template>
