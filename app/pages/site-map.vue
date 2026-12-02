<script setup lang="ts">
import { SERVICES } from '~/data/services'
import { offeringsFor } from '~/data/offerings'
import { GUIDES } from '~/data/guides'

usePageSeo('All pages', 'Every page on the ELLLATECH website in one list.')

const company = [
  ['/', 'Home'], ['/about/', 'About us'], ['/for-business/', 'For business'], ['/how-it-works/', 'How it works'],
  ['/pricing/', 'Pricing'], ['/gallery/', 'Gallery'], ['/work-with-us/', 'Work with us'], ['/sw/', 'Kiswahili']
]
const help = [
  ['/quote/', 'Get a quote'], ['/contact/', 'Contact'], ['/faq/', 'Questions'], ['/guides/', 'Guides'],
  ['/glossary/', 'Glossary'], ['/checklists/', 'Checklists'], ['/help-me-choose/', 'Help me choose'], ['/search/', 'Search'], ['/privacy/', 'Privacy'], ['/credits/', 'Photo credits']
]
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap py-12 sm:py-16">
        <p class="eyebrow">Site map</p>
        <h1 class="mt-2 text-4xl sm:text-5xl">Every page, in one place</h1>
      </div>
    </section>

    <section class="wrap py-12 sm:py-16">
      <h2 class="text-2xl sm:text-3xl">Services</h2>
      <div class="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <div v-for="s in SERVICES" :key="s.slug" class="card p-5">
          <NuxtLink :to="`/services/${s.slug}/`" class="flex items-center gap-3 font-bold text-night hover:text-deep"><Icon :name="s.icon" :size="24" class="shrink-0 text-purple" />{{ s.name }}</NuxtLink>
          <ul class="mt-4 space-y-2">
            <li v-for="o in offeringsFor(s.slug)" :key="o.slug"><NuxtLink :to="`/services/${s.slug}/${o.slug}/`" class="text-deep underline decoration-lavender underline-offset-4 hover:decoration-deep">{{ o.title }}</NuxtLink></li>
          </ul>
        </div>
      </div>

      <div class="mt-12 grid gap-10 md:grid-cols-3">
        <div>
          <h2 class="text-2xl">Company</h2>
          <ul class="mt-4 space-y-2"><li v-for="[to, label] in company" :key="to"><NuxtLink :to="to!" class="text-deep underline decoration-lavender underline-offset-4 hover:decoration-deep">{{ label }}</NuxtLink></li></ul>
        </div>
        <div>
          <h2 class="text-2xl">Help</h2>
          <ul class="mt-4 space-y-2"><li v-for="[to, label] in help" :key="to"><NuxtLink :to="to!" class="text-deep underline decoration-lavender underline-offset-4 hover:decoration-deep">{{ label }}</NuxtLink></li></ul>
        </div>
        <div>
          <h2 class="text-2xl">Guides</h2>
          <ul class="mt-4 space-y-2"><li v-for="g in GUIDES" :key="g.slug"><NuxtLink :to="`/guides/${g.slug}/`" class="text-deep underline decoration-lavender underline-offset-4 hover:decoration-deep">{{ g.title }}</NuxtLink></li></ul>
        </div>
      </div>
    </section>
  </div>
</template>
