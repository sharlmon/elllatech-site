<script setup lang="ts">
import { SERVICES } from '~/data/services'

const contact = useContact()
const base = useRuntimeConfig().app.baseURL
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
  <footer class="border-t border-line bg-white text-ink-soft">
    <div class="wrap grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1.2fr_1fr_1fr_1fr]">
      <div>
        <img :src="`${base}brand/ELLLATECH-logo.svg`" alt="ELLLATECH Horizon Limited" width="160" height="70" class="h-14 w-auto" />
        <p class="mt-4 max-w-sm">Laundry and carpet wash, fintech services, ICT accessories and repair, and digital solutions, under one name. Based in Kenya.</p>
      </div>

      <div>
        <h2 class="eyebrow">Services</h2>
        <ul class="mt-3 space-y-2">
          <li v-for="s in SERVICES" :key="s.slug">
            <NuxtLink :to="`/services/${s.slug}/`" class="hover:text-deep">{{ s.name }}</NuxtLink>
          </li>
        </ul>
      </div>

      <div v-for="c in columns" :key="c.title">
        <h2 class="eyebrow">{{ c.title }}</h2>
        <ul class="mt-3 space-y-2">
          <li v-for="l in c.links" :key="l.to"><NuxtLink :to="l.to" class="hover:text-deep">{{ l.label }}</NuxtLink></li>
        </ul>
      </div>

      <div>
        <h2 class="eyebrow">Contact</h2>
        <ul class="mt-3 space-y-2">
          <li v-if="contact.hasWhatsapp"><a :href="contact.whatsapp()" target="_blank" rel="noopener" class="hover:text-deep">WhatsApp</a></li>
          <li v-if="contact.hasPhone"><a :href="contact.phoneHref" class="hover:text-deep">{{ contact.phoneLabel }}</a></li>
          <li v-if="contact.hasEmail"><a :href="contact.emailHref" class="hover:text-deep">{{ contact.email }}</a></li>
          <li v-if="contact.hasAddress">{{ contact.address }}</li>
          <li v-if="!contact.hasAny">Contact details coming soon.</li>
          <li><NuxtLink to="/contact/" class="hover:text-deep">Contact page</NuxtLink></li>
        </ul>
      </div>
    </div>
    <div class="border-t border-line">
      <p class="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5 pb-24 text-sm md:pb-5 md:!pr-24">
        <span>&copy; {{ year }} ELLLATECH HORIZON LIMITED. All rights reserved.</span>
        <span class="flex gap-5">
          <NuxtLink to="/privacy/" class="hover:text-deep">Privacy</NuxtLink>
          <NuxtLink to="/credits/" class="hover:text-deep">Photo credits</NuxtLink>
          <NuxtLink to="/site-map/" class="hover:text-deep">All pages</NuxtLink>
          <NuxtLink to="/sw/" lang="sw" hreflang="sw" class="hover:text-deep">Kiswahili</NuxtLink>
        </span>
      </p>
    </div>
  </footer>
</template>
