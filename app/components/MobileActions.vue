<script setup lang="ts">
// A thumb-reach bar on phones: call and WhatsApp (or "Get a quote" until contact details exist).
const contact = useContact()
</script>

<template>
  <div class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-3 py-2 backdrop-blur md:hidden" style="padding-bottom: max(0.5rem, env(safe-area-inset-bottom))">
    <div class="mx-auto flex max-w-md gap-2">
      <a v-if="contact.hasPhone" :href="contact.phoneHref" class="btn btn-outline flex-1 !min-h-0 !py-2.5"><Icon name="phone" :size="19" /> Call</a>
      <a v-if="contact.hasWhatsapp" :href="contact.whatsapp()" target="_blank" rel="noopener" class="btn btn-primary flex-1 !min-h-0 !py-2.5"><Icon name="whatsapp" :size="19" /> WhatsApp</a>
      <NuxtLink v-if="!contact.hasWhatsapp" to="/quote/" class="btn btn-primary flex-1 !min-h-0 !py-2.5">Get a quote <Icon name="arrow" :size="18" /></NuxtLink>
    </div>
  </div>
</template>
