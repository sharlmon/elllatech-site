<script setup lang="ts">
import type { NuxtError } from '#app'
import { SERVICES } from '~/data/services'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
useSeoMeta({ title: 'Page not found | ELLLATECH', robots: 'noindex' })
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <SiteHeader />
    <main class="flex-1">
      <section class="hero">
        <div class="wrap py-16 sm:py-24">
          <p class="eyebrow">{{ notFound ? 'Error 404' : 'Something went wrong' }}</p>
          <h1 class="mt-2 max-w-2xl text-4xl sm:text-5xl">{{ notFound ? 'We could not find that page' : 'Please try again' }}</h1>
          <p class="mt-4 max-w-xl text-lg text-ink-soft">The page may have moved. Pick a service below, or start again from the home page.</p>
          <div class="mt-8 flex flex-col gap-3 sm:flex-row">
            <button class="btn btn-primary" type="button" @click="clearError({ redirect: '/' })">Back to home</button>
            <NuxtLink to="/site-map/" class="btn btn-outline" @click="clearError()">See all pages</NuxtLink>
          </div>
        </div>
      </section>
      <section class="wrap py-12">
        <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <li v-for="s in SERVICES" :key="s.slug">
            <NuxtLink :to="`/services/${s.slug}/`" class="card flex h-full items-center gap-3 p-4 hover:border-soft" @click="clearError()">
              <Icon :name="s.icon" :size="26" class="shrink-0 text-purple" /><span class="font-bold text-night">{{ s.name }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </main>
    <SiteFooter />
  </div>
</template>
