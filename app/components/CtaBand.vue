<script setup lang="ts">
import type { PhotoName } from '~/data/photos'

// The closing band of a page: a headline and the ways to reach us, on navy with the horizon glow.
// `photo` is still accepted so existing pages keep working, but the band no longer uses one.
const props = defineProps<{ title?: string; text?: string; message?: string; photo?: PhotoName }>()
const contact = useContact()
const link = computed(() => contact.whatsapp(props.message ?? 'Hello ELLLATECH,'))
</script>

<template>
  <section class="glow-band">
    <div class="wrap py-20 sm:py-28">
      <p class="eyebrow">Get in touch</p>
      <h2 class="mt-6 max-w-[16ch] text-[clamp(2.4rem,6vw,5rem)] !font-normal !leading-[1]">{{ title ?? 'Tell us what you need' }}</h2>
      <p class="mt-6 max-w-lg text-lg text-lavender sm:text-xl">{{ text ?? 'Send a message and we will reply with the details and the price.' }}</p>
      <div class="mt-10 flex flex-wrap gap-3">
        <a v-if="contact.hasWhatsapp" :href="link" class="btn btn-accent" target="_blank" rel="noopener"><Icon name="whatsapp" :size="20" /> WhatsApp us</a>
        <a v-if="contact.hasPhone" :href="contact.phoneHref" class="btn btn-glass"><Icon name="phone" :size="20" /> Call us</a>
        <NuxtLink v-if="!contact.hasWhatsapp" to="/quote/" class="btn btn-accent">Get a quote <Icon name="arrow-up-right" :size="18" /></NuxtLink>
        <NuxtLink v-if="!contact.hasPhone" to="/contact/" class="btn btn-glass">Contact us</NuxtLink>
      </div>
    </div>
  </section>
</template>
