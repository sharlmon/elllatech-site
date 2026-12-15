<script setup lang="ts">
defineProps<{ qr?: boolean }>()
const online = useRuntimeConfig().public.bookingApi
const base = useRuntimeConfig().app.baseURL
const contact = useContact()
// Four plain choices. Each opens the page that already handles it (booking, shop and quote pages sit one tap further in).
const services = [
  { art: 'carpet-wash', service: 'carpet', title: 'Carpet wash', text: 'Automatic washing for carpets and rugs.', to: '/services/carpet/' },
  { art: 'mpesa-banking', service: 'fintech', title: 'M-Pesa and banking', text: 'Agent services at the counter.', to: '/services/fintech/' },
  { art: 'repairs', service: 'ict', title: 'Repairs and accessories', text: 'Phones, laptops and covers.', to: '/services/ict/' },
  { art: 'digital', service: 'digital', title: 'Digital solutions', text: 'Websites and online tools for businesses.', to: '/for-business/' }
]
</script>

<template>
  <div class="dusk-home">
    <section class="dusk-hero" aria-labelledby="home-title">
      <h1 id="home-title">What do you <br /><span>need today?</span></h1>
      <img class="dusk-scene" :src="base + 'art/estate.svg'" width="390" height="275" alt="" fetchpriority="high" />
    </section>
    <section class="dusk-services" aria-labelledby="services-title">
      <h2 id="services-title">Our services</h2>
      <nav aria-label="Choose a service">
        <NuxtLink v-for="service in services" :key="service.to" :to="service.to" no-prefetch class="dusk-service" :data-service="service.service">
          <img :src="base + 'art/icons/' + service.art + '.svg'" width="96" height="96" alt="" loading="lazy" />
          <span class="dusk-copy"><strong>{{ service.title }}</strong><span>{{ service.text }}</span></span>
          <Icon name="arrow-right" :size="20" />
        </NuxtLink>
      </nav>
      <section v-if="qr && (contact.hasWhatsapp || contact.hasPhone || contact.hours || contact.address)" class="dusk-ask">
        <h2>Ask the team</h2>
        <p v-if="contact.hours">{{ contact.hours }}</p>
        <p v-if="contact.address">{{ contact.address }}</p>
        <div class="dusk-ask-actions">
          <a v-if="contact.hasWhatsapp" :href="contact.whatsapp('Hello ELLLATECH, I have a question.')" target="_blank" rel="noopener" class="btn btn-primary">WhatsApp</a>
          <a v-if="contact.hasPhone" :href="contact.phoneHref" class="btn btn-outline">Call {{ contact.phoneLabel }}</a>
        </div>
      </section>
    </section>
    <InstallHint v-if="online" />
  </div>
</template>
