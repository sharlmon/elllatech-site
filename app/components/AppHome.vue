<script setup lang="ts">
defineProps<{ qr?: boolean }>()
const online = useRuntimeConfig().public.bookingApi
const contact = useContact()
const services = [
  { icon: 'laundry', service: 'laundry', title: 'Laundry', text: 'Bring clothes to the counter', to: '/services/laundry/' },
  { icon: 'wrench', service: 'ict', title: 'Device repair', text: 'Phones, tablets & laptops', to: '/book/repair/' },
  { icon: 'bag', service: 'ict', title: 'Accessories shop', text: 'Phone & computer accessories', to: '/shop/' },
  { icon: 'bank', service: 'fintech', title: 'M-Pesa & banking', text: 'Agent services at the counter', to: '/services/fintech/' },
  { icon: 'ict', service: 'digital', title: 'Digital solutions', text: 'Websites, software & ERP', to: '/for-business/' }
]
</script>

<template>
  <div class="sun-home lagoon-width">
    <section class="sun-hero">
      <div class="sun-copy">
        <p class="lagoon-caption"><Icon name="pin" :size="19" />{{ contact.estate || 'Nairobi, Kenya' }}</p>
        <h1>Fresh carpets,<br /><em>less hassle.</em></h1>
        <p>Home pick-up or counter drop-off.</p>
        <NuxtLink to="/book/" class="btn btn-primary" no-prefetch>Book a carpet wash <Icon name="arrow-right" :size="22" /></NuxtLink>
      </div>
      <LagoonScene />
    </section>
    <h2>More in your estate</h2>
    <nav aria-label="Choose a service" class="sun-directory">
      <NuxtLink v-for="service in services" :key="service.to" :data-service="service.service" :to="service.to" no-prefetch>
        <span class="service-icon"><Icon :name="service.icon" :size="25" /></span>
        <span class="service-text"><strong>{{ service.title }}</strong>{{ service.text }}</span>
        <Icon name="arrow-right" :size="20" />
      </NuxtLink>
    </nav>
    <section v-if="qr && (contact.hasWhatsapp || contact.hasPhone || contact.hours || contact.address)" class="lagoon-panel mt-5">
      <h2>Ask the team</h2>
      <p v-if="contact.hours">{{ contact.hours }}</p>
      <p v-if="contact.address">{{ contact.address }}</p>
      <div class="mt-3 flex flex-wrap gap-2">
        <a v-if="contact.hasWhatsapp" :href="contact.whatsapp('Hello ELLLATECH, I have a question.')" target="_blank" rel="noopener" class="btn btn-primary">WhatsApp</a>
        <a v-if="contact.hasPhone" :href="contact.phoneHref" class="btn btn-outline">Call {{ contact.phoneLabel }}</a>
      </div>
    </section>
    <InstallHint v-if="online" />
  </div>
</template>
