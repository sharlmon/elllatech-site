<script setup lang="ts">
import type { PhotoName } from '~/data/photos'

const props = defineProps<{ title?: string; text?: string; message?: string; photo?: PhotoName }>()
const contact = useContact()
const link = computed(() => contact.whatsapp(props.message ?? 'Hello ELLLATECH,'))
</script>

<template>
  <section class="wrap py-12 sm:py-16">
    <div class="relative overflow-hidden rounded-[2rem] bg-night px-6 py-12 text-center sm:px-12">
      <div class="pointer-events-none absolute inset-0" aria-hidden="true">
        <Photo :name="props.photo ?? 'step-message-2'" sizes="100vw" class="opacity-30" />
        <div class="absolute inset-0 bg-night/75" />
      </div>
      <span class="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-bl-full bg-horizon/90" aria-hidden="true" />
      <span class="pointer-events-none absolute -bottom-12 -left-12 h-44 w-44 rounded-tr-full bg-deep" aria-hidden="true" />
      <div class="relative">
        <h2 class="mx-auto max-w-xl !text-white text-3xl sm:text-4xl">{{ title ?? 'Tell us what you need' }}</h2>
        <p class="mx-auto mt-3 max-w-lg text-lavender">{{ text ?? 'Send a message and we will reply with the details and the price.' }}</p>
        <div class="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a v-if="contact.hasWhatsapp" :href="link" class="btn btn-light" target="_blank" rel="noopener"><Icon name="whatsapp" :size="20" /> WhatsApp us</a>
          <a v-if="contact.hasPhone" :href="contact.phoneHref" class="btn border-2 border-lavender text-white hover:bg-deep"><Icon name="phone" :size="20" /> Call us</a>
          <NuxtLink v-if="!contact.hasWhatsapp && !contact.hasPhone" to="/contact/" class="btn btn-light">Contact us <Icon name="arrow" :size="18" /></NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>
