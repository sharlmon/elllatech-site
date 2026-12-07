<script setup lang="ts">
import { searchSite } from '~/data/search'

usePageSeo('Search', 'Search the ELLLATECH website: services, guides and answers.')
useSeoMeta({ robots: 'noindex, follow' })

const query = ref('')
const input = ref<HTMLInputElement | null>(null)
useAddressValue('q', value => (query.value = value))
onMounted(() => input.value?.focus())
const results = computed(() => searchSite(query.value))
const suggestions = ['carpet', 'M-Pesa', 'repair', 'website', 'price', 'backup']
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap py-12 sm:py-16">
        <p class="eyebrow">Search</p>
        <h1 class="mt-2 text-4xl sm:text-5xl">What are you looking for?</h1>
        <form class="mt-7 max-w-2xl" role="search" @submit.prevent>
          <label for="site-search" class="sr-only">Search this website</label>
          <input id="site-search" ref="input" v-model="query" type="search" placeholder="Try: carpet, repair, website" class="w-full rounded-full border-2 border-field bg-white px-6 py-4 text-lg text-ink focus:border-deep focus:outline-none" />
        </form>
        <div class="mt-4 flex flex-wrap gap-2">
          <button v-for="s in suggestions" :key="s" type="button" class="min-h-10 rounded-full border border-line bg-white px-4 py-1.5 font-semibold text-deep hover:border-soft" @click="query = s">{{ s }}</button>
        </div>
      </div>
    </section>

    <section class="wrap py-12 sm:py-16" aria-live="polite">
      <template v-if="results.length">
        <p class="text-sm text-ink-soft">{{ results.length }} {{ results.length === 1 ? 'result' : 'results' }}</p>
        <ul class="mt-4 grid gap-3 md:grid-cols-2">
          <li v-for="r in results" :key="r.to">
            <NuxtLink :to="r.to" class="card group flex h-full flex-col p-5 hover:border-soft hover:shadow-lg hover:shadow-deep/10">
              <span class="w-fit rounded-full bg-mist px-3 py-1 text-xs font-bold text-purple">{{ r.kind }}</span>
              <span class="mt-3 text-xl font-bold text-night">{{ r.title }}</span>
              <span class="mt-1 text-ink-soft">{{ r.summary }}</span>
            </NuxtLink>
          </li>
        </ul>
      </template>
      <div v-else class="card p-6 sm:p-8">
        <p class="text-lg text-ink-soft">{{ query.trim().length > 1 ? 'Nothing matched. Try a shorter word, or let us help you choose.' : 'Type a word above, or let us help you choose.' }}</p>
        <NuxtLink to="/help-me-choose/" class="btn btn-primary mt-5">Help me choose <Icon name="arrow" :size="18" /></NuxtLink>
      </div>
    </section>
  </div>
</template>
