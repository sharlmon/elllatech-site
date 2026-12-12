<script setup lang="ts">
defineProps<{ qr?: boolean }>()
const online = useRuntimeConfig().public.bookingApi
const contact = useContact()
const services = [
  { icon: 'rug', title: 'Book a carpet wash', text: 'Pick-up or drop-off', to: '/book/' },
  { icon: 'laundry', title: 'Laundry', text: 'Bring clothes to the counter', to: '/services/laundry/' },
  { icon: 'wrench', title: 'Device repair', text: 'Phones, tablets & laptops', to: '/book/repair/' },
  { icon: 'bag', title: 'Accessories shop', text: 'Phone & computer accessories', to: '/shop/' },
  { icon: 'bank', title: 'M-Pesa & banking', text: 'Agent services at the counter', to: '/services/fintech/' },
  { icon: 'ict', title: 'Digital solutions', text: 'Websites, software & ERP', to: '/for-business/' }
]
</script>

<template>
  <LagoonPage home :eyebrow="contact.estate || 'Nairobi, Kenya'" icon="pin">
    <template #intro>
      <h1>What do you<br />need <em>today?</em></h1>
      <p>Everyday services, right here in your estate.</p>
    </template>
    <nav aria-label="Choose a service" class="lagoon-panel lagoon-list">
      <NuxtLink v-for="service in services" :key="service.to" :to="service.to" no-prefetch>
        <span class="service-icon"><Icon :name="service.icon" :size="26" /></span>
        <span class="service-text"><strong>{{ service.title }}</strong>{{ service.text }}</span>
        <span class="service-arrow"><Icon name="arrow-right" :size="21" /></span>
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
  </LagoonPage>
</template>
