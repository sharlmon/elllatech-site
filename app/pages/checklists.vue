<script setup lang="ts">
import { SERVICES } from '~/data/services'

usePageSeo('Checklists', 'Simple printable checklists: before you hand in laundry, use a mobile money agent, bring in a device for repair, or plan a website.')

// Ticks stay on this device only, and are gone when the page is closed.
const lists: { service: string; title: string; items: string[] }[] = [
  { service: 'laundry', title: 'Before you hand in laundry or a carpet', items: ['Empty every pocket', 'Take out valuables and documents', 'Check care labels on delicate items', 'Note any stains or damage', 'Count the items, or note roughly how many'] },
  { service: 'fintech', title: 'At a mobile money or banking agent', items: ['Bring your phone and the identification required', 'Know the amount before you start', 'Enter your PIN yourself and keep it secret', 'Read the confirmation before you leave', 'Count your cash at the counter'] },
  { service: 'ict', title: 'Before a device repair', items: ['Back up your files if the device still turns on', 'Write down what is wrong and when it started', 'Bring the charger if power is the problem', 'Remove memory cards you want to keep', 'Ask for the likely cost before work starts'] },
  { service: 'digital', title: 'Before planning a website', items: ['Decide the one thing the site should achieve', 'Gather your contact details', 'Collect a few good photos', 'Write short descriptions of what you offer', 'Decide who will keep it up to date'] }
]
const done = ref<Record<string, boolean>>({})
const count = (service: string, items: string[]) => items.filter((_, i) => done.value[`${service}-${i}`]).length
function clear(service: string) {
  for (const key of Object.keys(done.value)) if (key.startsWith(`${service}-`)) done.value[key] = false
}
const printPage = () => window.print()
const icon = (slug: string) => SERVICES.find(s => s.slug === slug)!.icon
</script>

<template>
  <div>
    <section class="hero print:!bg-white">
      <div class="wrap py-12 sm:py-16 print:py-4">
        <p class="eyebrow print:hidden">Checklists</p>
        <h1 class="mt-2 text-4xl sm:text-5xl print:text-2xl">Get ready in a minute</h1>
        <p class="mt-4 max-w-2xl text-lg text-ink-soft print:hidden">Tick things off as you go, or print the lists. Your ticks stay on this device and are not sent anywhere.</p>
        <button type="button" class="btn btn-primary mt-7 print:hidden" @click="printPage">Print these lists</button>
      </div>
    </section>

    <section class="wrap grid gap-6 py-12 sm:py-16 md:grid-cols-2 print:grid-cols-2 print:gap-4 print:py-4">
      <article v-for="l in lists" :key="l.service" class="card break-inside-avoid p-6 sm:p-7 print:p-4">
        <div class="flex items-start gap-3">
          <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lavender text-night print:hidden"><Icon :name="icon(l.service)" :size="26" /></span>
          <h2 class="text-xl sm:text-2xl print:text-base">{{ l.title }}</h2>
        </div>
        <ul class="mt-5 space-y-1 print:mt-2">
          <li v-for="(item, i) in l.items" :key="item">
            <label class="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-mist print:min-h-0 print:py-0.5">
              <input v-model="done[`${l.service}-${i}`]" type="checkbox" class="h-5 w-5 shrink-0 accent-[#1a5fc0]" />
              <span :class="done[`${l.service}-${i}`] ? 'text-ink-soft line-through' : 'text-ink'">{{ item }}</span>
            </label>
          </li>
        </ul>
        <div class="mt-4 flex items-center justify-between gap-3 print:hidden">
          <p class="text-sm font-semibold text-purple" aria-live="polite">{{ count(l.service, l.items) }} of {{ l.items.length }} done</p>
          <button type="button" class="font-semibold text-deep hover:underline" @click="clear(l.service)">Clear</button>
        </div>
        <NuxtLink :to="`/services/${l.service}/`" class="mt-3 inline-flex items-center gap-2 font-bold text-deep print:hidden">About this service <Icon name="arrow" :size="18" /></NuxtLink>
      </article>
    </section>
  </div>
</template>
