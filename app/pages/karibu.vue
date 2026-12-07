<script setup lang="ts">
// The QR landing page. Posters around the estate point here (with ?src=...), so it is built for a
// phone held in one hand on slow data: one question, four big choices, and a way to talk to us. The
// logo is already in the header, so it is not repeated here.

const contact = useContact()

usePageSeo(
  'Karibu: what do you need today?',
  'M-Pesa and banking agent, phone and computer accessories, phone repairs, and carpet wash and laundry, all at ELLLATECH.'
)
</script>

<template>
  <div class="bg-grouped">
    <section class="wrap max-w-xl pb-12 pt-8 sm:pt-12">
      <div>
        <p class="text-lg font-bold text-deep">
          Karibu!<span v-if="contact.estate"> Your neighbours in {{ contact.estate }}.</span>
        </p>
        <h1 class="mt-2 text-4xl !font-extrabold sm:text-5xl">What do you need today?</h1>
        <p lang="sw" class="mt-2 text-lg text-ink-soft">Unahitaji nini leo?</p>
      </div>

      <HubChoices class="mt-7" />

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
