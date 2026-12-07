<script setup lang="ts">
// The QR landing page. Posters around the estate point here (with ?src=...), so it is built for a
// phone held in one hand on slow data: the logo, one question, four big choices, and a way to talk to us.
import { HUB_CHOICES } from '~/data/scan'

const contact = useContact()
const base = useRuntimeConfig().app.baseURL

usePageSeo(
  'Karibu: what do you need today?',
  'M-Pesa and banking agent, phone and computer accessories, phone repairs, and carpet wash and laundry, all at ELLLATECH.'
)
</script>

<template>
  <div class="bg-mist">
    <section class="wrap max-w-xl pb-12 pt-8 sm:pt-12">
      <div class="text-center">
        <img :src="`${base}brand/ELLLATECH-logo.svg`" alt="ELLLATECH Horizon Limited" width="1072" height="470" class="mx-auto h-auto w-64 sm:w-72" />
        <p class="mt-5 text-lg font-bold text-deep">
          Karibu!<span v-if="contact.estate"> Your neighbours in {{ contact.estate }}.</span>
        </p>
        <h1 class="mt-2 text-4xl !font-extrabold sm:text-5xl">What do you need today?</h1>
        <p lang="sw" class="mt-2 text-lg text-ink-soft">Unahitaji nini leo?</p>
      </div>

      <ul class="mt-8 space-y-3">
        <li v-for="c in HUB_CHOICES" :key="c.key">
          <NuxtLink
            :to="c.to"
            class="group flex min-h-24 items-center gap-4 rounded-3xl border border-line bg-white p-4 shadow-sm shadow-deep/5 transition active:scale-[0.99] hover:-translate-y-0.5 hover:border-soft hover:shadow-lg hover:shadow-deep/10 sm:p-5"
          >
            <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-deep text-white"><Icon :name="c.icon" :size="30" /></span>
            <span class="min-w-0 flex-1">
              <span class="block text-lg font-extrabold leading-tight text-night sm:text-xl">{{ c.title }}</span>
              <span lang="sw" class="block text-sm font-semibold text-deep">{{ c.sw }}</span>
              <span class="mt-0.5 block text-sm text-ink-soft">{{ c.text }}</span>
            </span>
            <Icon name="arrow" :size="22" class="shrink-0 text-deep transition group-hover:translate-x-1" />
          </NuxtLink>
        </li>
      </ul>

      <NuxtLink to="/for-business/" class="mt-3 flex items-center gap-3 rounded-2xl px-4 py-3 font-semibold text-night hover:bg-white">
        <Icon name="digital" :size="22" class="text-deep" />
        <span class="flex-1">Run a business? Websites and digital tools <span lang="sw" class="text-ink-soft">· Kwa biashara</span></span>
        <Icon name="arrow" :size="18" class="text-deep" />
      </NuxtLink>

      <div class="mt-8 rounded-3xl bg-night p-6 text-center text-white">
        <h2 class="!text-white text-2xl">Not sure? Just ask us.</h2>
        <p lang="sw" class="mt-1 text-lavender">Una swali? Tuulize.</p>
        <div class="mt-5 flex flex-col gap-3">
          <a v-if="contact.hasWhatsapp" :href="contact.whatsapp('Hello ELLLATECH, I have a question.')" target="_blank" rel="noopener" class="btn bg-horizon !py-3.5 text-lg text-night hover:bg-white">
            <Icon name="whatsapp" :size="22" /> Chat on WhatsApp
          </a>
          <a v-if="contact.hasPhone" :href="contact.phoneHref" class="btn border-2 border-lavender/60 text-white hover:bg-white/10"><Icon name="phone" :size="20" /> Call {{ contact.phoneLabel }}</a>
          <NuxtLink v-if="!contact.hasWhatsapp && !contact.hasPhone" to="/contact/" class="btn bg-horizon text-night hover:bg-white">How to reach us <Icon name="arrow" :size="18" /></NuxtLink>
        </div>
        <p v-if="contact.hours" class="mt-5 inline-flex items-center gap-2 text-sm text-lavender"><Icon name="clock" :size="17" /> Open {{ contact.hours }}</p>
        <p v-if="contact.hasAddress" class="mt-1 flex items-center justify-center gap-2 text-sm text-lavender"><Icon name="pin" :size="17" /> {{ contact.address }}</p>
      </div>

      <p class="mt-8 text-center text-sm text-ink-soft">
        <NuxtLink to="/" class="font-semibold text-deep underline underline-offset-4">See our full website</NuxtLink>
        <span aria-hidden="true"> · </span>
        <NuxtLink to="/sw/" lang="sw" class="font-semibold text-deep underline underline-offset-4">Kiswahili</NuxtLink>
      </p>
    </section>
  </div>
</template>
