<script setup lang="ts">
// The phone's floating dock: the places people go most, with the way to reach us in the middle.
// "Menu" opens the same sheet as the header button.
const contact = useContact()
const route = useRoute()
const menu = useState('menu-open', () => false)
const book = useState('book-sheet', () => false)
const online = useRuntimeConfig().public.bookingApi
const on = (to: string) => (to === '/' ? route.path === '/' : route.path.startsWith(to))
</script>

<template>
  <nav class="dock md:hidden" aria-label="Quick">
    <NuxtLink to="/" class="dock__item" :aria-current="on('/') || undefined"><Icon name="home" :size="22" />Home</NuxtLink>
    <NuxtLink to="/shop/" class="dock__item" :aria-current="on('/shop/') || undefined"><Icon name="bag" :size="22" />Shop</NuxtLink>
    <button v-if="online" type="button" class="dock__item dock__item--main" aria-haspopup="dialog" @click="book = true"><Icon name="plus" :size="22" />Book</button>
    <a v-else-if="contact.hasWhatsapp" :href="contact.whatsapp()" target="_blank" rel="noopener" class="dock__item dock__item--main"><Icon name="whatsapp" :size="22" />Chat</a>
    <a v-else-if="contact.hasPhone" :href="contact.phoneHref" class="dock__item dock__item--main"><Icon name="phone" :size="22" />Call</a>
    <NuxtLink v-else to="/quote/" class="dock__item dock__item--main"><Icon name="tag" :size="22" />Quote</NuxtLink>
    <NuxtLink to="/track/" class="dock__item" :aria-current="on('/track/') || undefined"><Icon name="clock" :size="22" />Track</NuxtLink>
    <button type="button" class="dock__item" :aria-expanded="menu" aria-controls="mobile-menu" @click="menu = !menu"><Icon :name="menu ? 'close' : 'menu'" :size="22" />Menu</button>
  </nav>
</template>
