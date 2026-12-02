<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
useSeoMeta({ title: 'Page not found | ELLLATECH', robots: 'noindex' })
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <SiteHeader />
    <main class="wrap flex flex-1 flex-col items-start justify-center py-20">
      <p class="eyebrow">{{ notFound ? 'Error 404' : 'Something went wrong' }}</p>
      <h1 class="mt-2 text-4xl sm:text-5xl">{{ notFound ? 'We could not find that page' : 'Please try again' }}</h1>
      <p class="mt-4 max-w-xl text-lg text-ink-soft">The page may have moved. You can start again from the home page.</p>
      <button class="btn btn-primary mt-8" type="button" @click="clearError({ redirect: '/' })">Back to home</button>
    </main>
    <SiteFooter />
  </div>
</template>
