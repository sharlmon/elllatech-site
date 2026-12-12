<script setup lang="ts">
const contact = useContact()
</script>

<template>
  <footer class="lagoon-footer">
    <div class="lagoon-width">
      <span>© {{ new Date().getFullYear() }} ELLLATECH Horizon Limited</span>
      <nav aria-label="Footer">
        <a v-if="contact.hasWhatsapp" :href="contact.whatsapp()" target="_blank" rel="noopener">WhatsApp</a>
        <a v-if="contact.hasPhone" :href="contact.phoneHref">Call us</a>
        <a v-if="contact.hasEmail" :href="contact.emailHref">Email</a>
        <NuxtLink to="/contact/">Contact</NuxtLink>
        <NuxtLink to="/faq/">Help</NuxtLink>
        <NuxtLink to="/privacy/">Privacy</NuxtLink>
        <NuxtLink to="/credits/">Credits</NuxtLink>
        <NuxtLink to="/site-map/">All pages</NuxtLink>
      </nav>
    </div>
  </footer>
</template>
