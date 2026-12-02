<script setup lang="ts">
import { SERVICES, serviceBySlug } from '~/data/services'

const route = useRoute()
const service = serviceBySlug(String(route.params.slug))
if (!service) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

const contact = useContact()
const others = SERVICES.filter(s => s.slug !== service.slug)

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
    <section class="bg-mist">
      <div class="wrap py-12 sm:py-16">
        <NuxtLink to="/#services" class="inline-flex items-center gap-1 font-semibold text-purple hover:text-deep">&larr; All services</NuxtLink>
        <div class="mt-5 flex items-start gap-4">
          <span
            class="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl sm:flex"
            :class="service.tile === 'tr' ? 'bg-horizon text-night' : service.tile === 'bl' ? 'bg-deep text-white' : 'bg-soft text-night'"
          >
            <Icon :name="service.icon" :size="32" />
          </span>
          <div>
            <h1 class="text-4xl sm:text-5xl">{{ service.name }}</h1>
            <p class="mt-4 max-w-2xl text-lg text-ink-soft">{{ service.intro }}</p>
          </div>
        </div>
        <div class="mt-8 flex flex-col gap-3 sm:flex-row">
          <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(service.message)" class="btn btn-primary" target="_blank" rel="noopener">
            <Icon name="whatsapp" :size="20" /> Ask on WhatsApp
          </a>
          <a v-if="contact.hasPhone" :href="contact.phoneHref" class="btn btn-outline"><Icon name="phone" :size="20" /> Call us</a>
          <NuxtLink v-if="!contact.hasWhatsapp && !contact.hasPhone" to="/contact/" class="btn btn-primary">Get in touch <Icon name="arrow" :size="18" /></NuxtLink>
        </div>
      </div>
    </section>

    <section class="wrap grid gap-10 py-14 sm:py-16 lg:grid-cols-2">
      <div>
        <h2 class="text-3xl">What we offer</h2>
        <ul class="mt-6 space-y-3">
          <li v-for="o in service.offers" :key="o" class="flex gap-3">
            <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lavender text-night"><Icon name="check" :size="17" /></span>
            <span class="text-lg">{{ o }}</span>
          </li>
        </ul>
      </div>
      <div>
        <h2 class="text-3xl">How it works</h2>
        <ol class="mt-6 space-y-5">
          <li v-for="(s, i) in service.steps" :key="s.title" class="flex gap-4">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-deep font-bold text-white">{{ i + 1 }}</span>
            <div>
              <h3 class="text-xl">{{ s.title }}</h3>
              <p class="mt-1 text-ink-soft">{{ s.text }}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <section class="wrap pb-6">
      <h2 class="text-3xl">Questions</h2>
      <div class="mt-6 max-w-3xl"><FaqList :items="service.faq" /></div>
    </section>

    <section class="bg-mist mt-14">
      <div class="wrap py-12">
        <h2 class="text-2xl">Our other services</h2>
        <div class="mt-5 grid gap-4 sm:grid-cols-3">
          <NuxtLink v-for="s in others" :key="s.slug" :to="`/services/${s.slug}/`" class="card flex items-center gap-3 p-4 hover:border-soft">
            <Icon :name="s.icon" :size="26" class="shrink-0 text-purple" />
            <span class="font-bold text-night">{{ s.name }}</span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <CtaBand :message="service.message" />
  </div>
</template>
