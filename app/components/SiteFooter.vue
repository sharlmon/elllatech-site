<script setup lang="ts">
import { SERVICES } from '~/data/services'

const contact = useContact()
const base = useRuntimeConfig().app.baseURL
const year = new Date().getFullYear()
</script>

<template>
  <footer class="bg-night text-lavender">
    <div class="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
      <div>
        <img :src="`${base}brand/ELLLATECH-lockup-horizontal-reverse.svg`" alt="ELLLATECH Horizon Limited" width="170" height="46" class="h-10 w-auto" />
        <p class="mt-4 max-w-sm text-lavender">Laundry and carpet wash, fintech services, ICT accessories and repair, and digital solutions, under one name.</p>
      </div>

      <div>
        <h2 class="!text-base !font-bold !tracking-normal !text-white">Services</h2>
        <ul class="mt-3 space-y-2">
          <li v-for="s in SERVICES" :key="s.slug">
            <NuxtLink :to="`/services/${s.slug}/`" class="hover:text-white">{{ s.name }}</NuxtLink>
          </li>
        </ul>
      </div>

      <div>
        <h2 class="!text-base !font-bold !tracking-normal !text-white">Contact</h2>
        <ul class="mt-3 space-y-2">
          <li v-if="contact.hasWhatsapp"><a :href="contact.whatsapp()" target="_blank" rel="noopener" class="hover:text-white">WhatsApp</a></li>
          <li v-if="contact.hasPhone"><a :href="contact.phoneHref" class="hover:text-white">{{ contact.phoneLabel }}</a></li>
          <li v-if="contact.hasEmail"><a :href="contact.emailHref" class="hover:text-white">{{ contact.email }}</a></li>
          <li v-if="contact.hasAddress">{{ contact.address }}</li>
          <li v-if="!contact.hasAny">Contact details coming soon.</li>
          <li><NuxtLink to="/quote/" class="hover:text-white">Get a quote</NuxtLink></li>
          <li><NuxtLink to="/faq/" class="hover:text-white">Questions</NuxtLink></li>
          <li><NuxtLink to="/about/" class="hover:text-white">About us</NuxtLink></li>
        </ul>
      </div>
    </div>
    <div class="border-t border-deep">
      <p class="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5 pb-24 text-sm text-lavender md:pb-5">
        <span>&copy; {{ year }} ELLLATECH HORIZON LIMITED. All rights reserved.</span>
        <NuxtLink to="/privacy/" class="hover:text-white">Privacy</NuxtLink>
      </p>
    </div>
  </footer>
</template>
