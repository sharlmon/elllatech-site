<script setup lang="ts">
import { SERVICES } from '~/data/services'

const contact = useContact()
const year = new Date().getFullYear()

const columns = [
  {
    title: 'Company',
    links: [
      { to: '/about/', label: 'About us' },
      { to: '/for-business/', label: 'For business' },
      { to: '/how-it-works/', label: 'How it works' },
      { to: '/pricing/', label: 'Pricing' },
      { to: '/gallery/', label: 'Gallery' },
      { to: '/work-with-us/', label: 'Work with us' }
    ]
  },
  {
    title: 'Help',
    links: [
      { to: '/help-me-choose/', label: 'Help me choose' },
      { to: '/quote/', label: 'Get a quote' },
      { to: '/faq/', label: 'Questions' },
      { to: '/guides/', label: 'Guides' },
      { to: '/checklists/', label: 'Checklists' },
      { to: '/glossary/', label: 'Glossary' }
    ]
  }
]
</script>

<template>
  <footer class="glow-band band-dark text-lavender">
    <div class="wrap grid gap-12 pb-12 pt-20 md:grid-cols-2 lg:grid-cols-[1.5fr_1.1fr_1fr_1fr_1.1fr]">
      <div>
        <BrandLogo on-dark />
        <p class="mt-5 max-w-sm leading-relaxed">Laundry and carpet wash, fintech services, ICT accessories and repair, and digital solutions, under one name. Based in Kenya.</p>
      </div>

      <div>
        <h2 class="eyebrow">Services</h2>
        <ul class="mt-5 space-y-3">
          <li v-for="s in SERVICES" :key="s.slug">
            <NuxtLink :to="`/services/${s.slug}/`" class="transition hover:text-white">{{ s.name }}</NuxtLink>
          </li>
        </ul>
      </div>

      <div v-for="c in columns" :key="c.title">
        <h2 class="eyebrow">{{ c.title }}</h2>
        <ul class="mt-5 space-y-3">
          <li v-for="l in c.links" :key="l.to"><NuxtLink :to="l.to" class="transition hover:text-white">{{ l.label }}</NuxtLink></li>
        </ul>
      </div>

      <div>
        <h2 class="eyebrow">Contact</h2>
        <ul class="mt-5 space-y-3">
          <li v-if="contact.hasWhatsapp"><a :href="contact.whatsapp()" target="_blank" rel="noopener" class="transition hover:text-white">WhatsApp</a></li>
          <li v-if="contact.hasPhone"><a :href="contact.phoneHref" class="transition hover:text-white">{{ contact.phoneLabel }}</a></li>
          <li v-if="contact.hasEmail"><a :href="contact.emailHref" class="transition hover:text-white">{{ contact.email }}</a></li>
          <li v-if="contact.hasAddress">{{ contact.address }}</li>
          <li v-if="!contact.hasAny">Contact details coming soon.</li>
          <li><NuxtLink to="/contact/" class="transition hover:text-white">Contact page</NuxtLink></li>
        </ul>
      </div>
    </div>

    <div class="wrap overflow-hidden" aria-hidden="true">
      <p class="wordmark text-center">ELLLATECH</p>
    </div>

    <div class="border-t border-white/10">
      <p class="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5 pb-24 text-sm text-lavender/80 md:pb-5 md:!pr-24">
        <span>&copy; {{ year }} ELLLATECH HORIZON LIMITED. All rights reserved.</span>
        <span class="flex gap-5">
          <NuxtLink to="/privacy/" class="transition hover:text-white">Privacy</NuxtLink>
          <NuxtLink to="/credits/" class="transition hover:text-white">Photo credits</NuxtLink>
          <NuxtLink to="/site-map/" class="transition hover:text-white">All pages</NuxtLink>
        </span>
      </p>
    </div>
  </footer>
</template>
