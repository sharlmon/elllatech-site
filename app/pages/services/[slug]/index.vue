<script setup lang="ts">
import { SERVICES, serviceBySlug } from '~/data/services'
import { offeringsFor } from '~/data/offerings'

const route = useRoute()
const service = serviceBySlug(String(route.params.slug))
if (!service) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

const contact = useContact()
const others = SERVICES.filter(s => s.slug !== service.slug)
const offerings = offeringsFor(service.slug)
const accent = service.tile === 'tr' ? 'bg-horizon' : service.tile === 'bl' ? 'bg-deep' : 'bg-soft'

usePageSeo(service.name, `${service.summary} ${service.intro}`)
useJsonLd('faq', faqData(service.faq))
useJsonLd('service', {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: service.name,
  description: service.summary,
  provider: { '@type': 'Organization', name: 'ELLLATECH Horizon Limited' },
  areaServed: 'KE'
})
</script>

<template>
  <div v-if="service">
    <!-- Hero -->
    <section class="hero">
      <div class="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_1fr]">
        <div>
          <Breadcrumbs :items="[{ label: 'Services', to: '/services/' }, { label: service.short }]" />
          <h1 class="mt-5 text-4xl sm:text-5xl">{{ service.name }}</h1>
          <p class="mt-4 max-w-xl text-lg text-ink-soft">{{ service.intro }}</p>
          <div class="mt-8 flex flex-col gap-3 sm:flex-row">
            <NuxtLink v-if="service.slug === 'laundry'" to="/book/carpet/" class="btn btn-primary">Book a carpet wash <Icon name="arrow" :size="18" /></NuxtLink>
            <NuxtLink v-else-if="service.slug === 'ict'" to="/book/repair/" class="btn btn-primary">Book a repair <Icon name="arrow" :size="18" /></NuxtLink>
            <NuxtLink v-else :to="`/quote/?service=${service.slug}`" class="btn btn-primary">Get a quote <Icon name="arrow" :size="18" /></NuxtLink>
            <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(service.message)" class="btn btn-outline" target="_blank" rel="noopener">
              <Icon name="whatsapp" :size="20" /> Ask on WhatsApp
            </a>
            <a v-else-if="contact.hasPhone" :href="contact.phoneHref" class="btn btn-outline"><Icon name="phone" :size="20" /> Call us</a>
          </div>
        </div>
        <div class="relative">
          <span class="absolute -right-3 -top-3 h-24 w-24 rounded-full sm:-right-5 sm:-top-5 sm:h-32 sm:w-32" :class="accent" aria-hidden="true" />
          <div class="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-xl shadow-deep/15">
            <Photo :name="service.photo" priority sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
        </div>
      </div>
    </section>

    <!-- Detail pages -->
    <section class="wrap pt-14 sm:pt-20">
      <p class="eyebrow">Choose what you need</p>
      <h2 class="mt-2 text-3xl sm:text-4xl">Two ways we can help</h2>
      <div class="mt-8 grid gap-6 md:grid-cols-2">
        <NuxtLink v-for="(o, i) in offerings" :key="o.slug" v-reveal="i * 90" :to="`/services/${service.slug}/${o.slug}/`" class="card group grid overflow-hidden transition hover:-translate-y-1 hover:border-soft hover:shadow-xl hover:shadow-deep/10 sm:grid-cols-[0.9fr_1.1fr]">
          <div class="aspect-[16/10] overflow-hidden sm:aspect-auto sm:min-h-52"><Photo :name="o.photo" sizes="(min-width: 768px) 25vw, 100vw" class="transition duration-500 group-hover:scale-105" /></div>
          <div class="flex flex-col justify-center p-6">
            <h3 class="text-xl">{{ o.title }}</h3>
            <p class="mt-2 text-ink-soft">{{ o.summary }}</p>
            <span class="mt-4 inline-flex items-center gap-2 font-bold text-deep">See details <Icon name="arrow" :size="18" class="transition group-hover:translate-x-1" /></span>
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- What we offer -->
    <section class="wrap grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
      <div v-reveal class="relative aspect-[4/3] overflow-hidden rounded-[2rem] lg:order-2">
        <Photo :name="service.photo2" />
      </div>
      <div>
        <p class="eyebrow">What we offer</p>
        <h2 class="mt-2 text-3xl sm:text-4xl">Done properly, explained clearly</h2>
        <ul class="mt-6 space-y-3">
          <li v-for="o in service.offers" :key="o" class="flex gap-3">
            <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lavender text-night"><Icon name="check" :size="17" /></span>
            <span class="text-lg">{{ o }}</span>
          </li>
        </ul>
      </div>
    </section>

    <!-- At the counter: what to bring, staying safe, opening hours (agent services) -->
    <section v-if="service.bring || service.safety" class="wrap pb-14 sm:pb-20">
      <p class="eyebrow">At the counter</p>
      <h2 class="mt-2 text-3xl sm:text-4xl">Before you come in</h2>
      <div class="mt-8 grid gap-5 md:grid-cols-2">
        <div v-if="service.bring" class="card p-6 sm:p-8">
          <h3 class="flex items-center gap-3 text-xl"><Icon name="check" :size="22" class="text-deep" /> What to bring</h3>
          <ul class="mt-4 space-y-3">
            <li v-for="b in service.bring" :key="b" class="flex gap-3"><span class="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-soft" aria-hidden="true" />{{ b }}</li>
          </ul>
          <p v-if="contact.hours" class="mt-6 flex items-center gap-2 rounded-2xl bg-mist px-4 py-3 font-semibold text-night"><Icon name="clock" :size="20" class="text-deep" /> Open {{ contact.hours }}</p>
        </div>
        <div v-if="service.safety" class="rounded-3xl bg-night p-6 text-white sm:p-8">
          <h3 class="flex items-center gap-3 !text-white text-xl"><Icon name="shield" :size="22" class="text-horizon" /> Keep your money safe</h3>
          <ul class="mt-4 space-y-3">
            <li v-for="t in service.safety" :key="t" class="flex gap-3 text-lavender"><span class="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-horizon" aria-hidden="true" />{{ t }}</li>
          </ul>
        </div>
      </div>
    </section>

    <section v-if="service.photo3" class="wrap pb-14 sm:pb-20">
      <div v-reveal class="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-mist lg:grid-cols-2">
        <div class="relative aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-80"><Photo :name="service.photo3" class="absolute inset-0" /></div>
        <div class="p-8 sm:p-12">
          <p class="eyebrow">Carpets and soft furnishings</p>
          <h2 class="mt-2 text-3xl">Automatic carpet wash</h2>
          <p class="mt-3 text-ink-soft">Tell us what needs cleaning and roughly how big it is, and we will give you a price before we start.</p>
        </div>
      </div>
    </section>

    <!-- How it works -->
    <section class="bg-mist">
      <div class="wrap py-14 sm:py-20">
        <p class="eyebrow">How it works</p>
        <h2 class="mt-2 text-3xl sm:text-4xl">Three simple steps</h2>
        <ol class="mt-8 grid gap-5 md:grid-cols-3">
          <li v-for="(s, i) in service.steps" :key="s.title" v-reveal="i * 90" class="rounded-3xl bg-white p-6 shadow-sm shadow-deep/5">
            <span class="flex h-11 w-11 items-center justify-center rounded-full bg-deep text-lg font-bold text-white">{{ i + 1 }}</span>
            <h3 class="mt-4 text-xl">{{ s.title }}</h3>
            <p class="mt-2 text-ink-soft">{{ s.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section class="wrap py-14 sm:py-20">
      <h2 class="text-3xl">Questions</h2>
      <div class="mt-6 max-w-3xl"><FaqList :items="service.faq" /></div>
    </section>

    <!-- Other services -->
    <section class="wrap pb-6">
      <h2 class="text-2xl">Our other services</h2>
      <div class="mt-5 grid gap-4 sm:grid-cols-3">
        <NuxtLink v-for="s in others" :key="s.slug" :to="`/services/${s.slug}/`" class="card group overflow-hidden hover:border-soft">
          <div class="aspect-[16/9] overflow-hidden"><Photo :name="s.photo" sizes="(min-width: 640px) 33vw, 100vw" class="transition duration-500 group-hover:scale-105" /></div>
          <div class="flex items-center gap-3 p-4">
            <Icon :name="s.icon" :size="24" class="shrink-0 text-purple" />
            <span class="font-bold text-night">{{ s.name }}</span>
          </div>
        </NuxtLink>
      </div>
    </section>

    <CtaBand :message="service.message" />
  </div>
</template>
