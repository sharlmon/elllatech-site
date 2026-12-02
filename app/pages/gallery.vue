<script setup lang="ts">
import type { PhotoName } from '~/data/photos'

usePageSeo('Gallery', 'Pictures of the kinds of work ELLLATECH does: laundry, mobile money, ICT repair and digital solutions.')

type Group = 'laundry' | 'fintech' | 'ict' | 'digital' | 'people'
const filters: { key: Group | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'laundry', label: 'Laundry' },
  { key: 'fintech', label: 'Fintech' },
  { key: 'ict', label: 'ICT and repair' },
  { key: 'digital', label: 'Digital' },
  { key: 'people', label: 'People' }
]
const shots: { name: PhotoName; group: Group }[] = [
  { name: 'laundry-4', group: 'laundry' },
  { name: 'fintech-3', group: 'fintech' },
  { name: 'ict-3', group: 'ict' },
  { name: 'digital-3', group: 'digital' },
  { name: 'team-1', group: 'people' },
  { name: 'laundry-1', group: 'laundry' },
  { name: 'fintech-4', group: 'fintech' },
  { name: 'ict-1', group: 'ict' },
  { name: 'digital-4', group: 'digital' },
  { name: 'people-1', group: 'people' },
  { name: 'laundry-5', group: 'laundry' },
  { name: 'step-message-2', group: 'people' },
  { name: 'ict-2', group: 'ict' },
  { name: 'digital-1', group: 'digital' },
  { name: 'notes-2', group: 'people' },
  { name: 'step-deliver', group: 'laundry' },
  { name: 'home-1', group: 'laundry' },
  { name: 'digital-2', group: 'digital' }
]
const active = ref<Group | 'all'>('all')
const shown = computed(() => (active.value === 'all' ? shots : shots.filter(s => s.group === active.value)))
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap py-12 sm:py-16">
        <p class="eyebrow">Gallery</p>
        <h1 class="mt-2 max-w-3xl text-4xl sm:text-5xl">The kinds of work we do</h1>
        <p class="mt-4 max-w-2xl text-lg text-ink-soft">These are stock photographs that illustrate our services. Photos of our own work and team will appear here.</p>
      </div>
    </section>

    <section class="wrap py-12 sm:py-16">
      <div class="flex flex-wrap gap-2" role="group" aria-label="Show photos for">
        <button
          v-for="f in filters"
          :key="f.key"
          type="button"
          class="min-h-11 rounded-full border-2 px-5 py-2 font-semibold transition"
          :class="active === f.key ? 'border-deep bg-deep text-white' : 'border-line text-deep hover:border-soft'"
          :aria-pressed="active === f.key"
          @click="active = f.key"
        >
          {{ f.label }}
        </button>
      </div>

      <ul class="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
        <li v-for="s in shown" :key="s.name" class="group mb-5 break-inside-avoid overflow-hidden rounded-3xl bg-mist">
          <GalleryPhoto :name="s.name" />
        </li>
      </ul>
    </section>

    <CtaBand />
  </div>
</template>
