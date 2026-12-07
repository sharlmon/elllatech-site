<script setup lang="ts">
import type { PhotoName } from '~/data/photos'

// The closing band of a page: a photograph with a shade, a headline and the ways to reach us.
const props = defineProps<{ title?: string; text?: string; message?: string; photo?: PhotoName }>()
const contact = useContact()
const link = computed(() => contact.whatsapp(props.message ?? 'Hello ELLLATECH,'))
</script>

<template>
  <section class="bg-grouped py-12 sm:py-16">
    <div class="wrap">
      <div class="hero-band">
        <Photo :name="props.photo ?? 'step-message-2'" sizes="(min-width: 1240px) 1200px, 100vw" alt="" />
        <div class="py-6">
          <p class="eyebrow">Get in touch</p>
          <h2 class="mt-3 max-w-[18ch] text-[clamp(2rem,4.5vw,3.3rem)] !font-normal !leading-[1.05]">{{ title ?? 'Tell us what you need' }}</h2>
          <p class="mt-4 max-w-lg text-lg text-white/90">{{ text ?? 'Send a message and we will reply with the details and the price.' }}</p>
          <div class="mt-7 flex flex-wrap gap-3">
            <a v-if="contact.hasWhatsapp" :href="link" class="btn btn-accent" target="_blank" rel="noopener"><Icon name="whatsapp" :size="20" /> WhatsApp us</a>
            <a v-if="contact.hasPhone" :href="contact.phoneHref" class="btn btn-glass"><Icon name="phone" :size="20" /> Call us</a>
            <NuxtLink v-if="!contact.hasWhatsapp" to="/quote/" class="btn btn-accent">Get a quote <Icon name="arrow-up-right" :size="18" /></NuxtLink>
            <NuxtLink v-if="!contact.hasPhone" to="/contact/" class="btn btn-glass">Contact us</NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
