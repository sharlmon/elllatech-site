<script setup lang="ts">
// The home screen when the booking server is on: an app-style list of services, reached from the
// QR code. Sign in and Sign up are in the header; an account is asked for only when someone books
// or orders, so looking around never needs one.
const customer = useCustomer()
const contact = useContact()
const tiles = [
  { icon: 'carpet', title: 'Carpet wash', text: 'Pick-up or drop-off', to: '/book/carpet/', account: true },
  { icon: 'wrench', title: 'Phone repair', text: 'Book and follow it', to: '/book/repair/', account: true },
  { icon: 'bag', title: 'Shop', text: 'Phone and computer accessories', to: '/shop/', account: false },
  { icon: 'fintech', title: 'M-Pesa and banking', text: 'Agent services at the counter', to: '/services/fintech/', account: false },
  { icon: 'digital', title: 'Digital solutions', text: 'Websites and tools for business', to: '/for-business/', account: false },
  { icon: 'clock', title: 'Track', text: 'Where is my booking?', to: '/track/', account: false }
]
const first = computed(() => customer.user.value?.name.split(' ')[0])
</script>

<template>
  <div class="bg-mist">
    <section class="hero hero-dark">
      <div class="wrap max-w-2xl pb-10 pt-8 sm:pt-12">
        <p class="eyebrow">ELLLATECH Horizon Limited</p>
        <h1 class="mt-2 text-4xl !text-white sm:text-5xl">{{ first ? `Hello, ${first}` : 'What do you need today?' }}</h1>
        <p class="mt-3 max-w-md text-lavender">Choose a service. You make a free account when you book or order, so we can keep it all in one place for you.</p>
        <div v-if="customer.checked.value && !customer.user.value" class="mt-6 flex gap-3">
          <NuxtLink :to="{ path: '/account/', query: { mode: 'signup' } }" class="btn btn-accent">Sign up</NuxtLink>
          <NuxtLink to="/account/" class="btn btn-outline !border-white/40 !text-white">Sign in</NuxtLink>
        </div>
      </div>
    </section>

    <section class="wrap max-w-2xl pb-28 pt-6">
      <ul class="grid grid-cols-2 gap-3">
        <li v-for="t in tiles" :key="t.title">
          <NuxtLink :to="t.to" class="tile h-full">
            <span class="tile__icon"><Icon :name="t.icon" :size="24" /></span>
            <span class="block">
              <span class="block text-[1.02rem] font-semibold leading-tight text-night">{{ t.title }}</span>
              <span class="mt-1 block text-sm leading-snug text-ink-soft">{{ t.text }}</span>
            </span>
          </NuxtLink>
        </li>
      </ul>
      <InstallHint />
      <p class="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold">
        <NuxtLink to="/faq/" class="text-deep underline underline-offset-4">Help</NuxtLink>
        <NuxtLink to="/contact/" class="text-deep underline underline-offset-4">Contact</NuxtLink>
        <a v-if="contact.hasWhatsapp" :href="contact.whatsapp()" target="_blank" rel="noopener" class="text-deep underline underline-offset-4">WhatsApp us</a>
        <NuxtLink to="/privacy/" class="text-deep underline underline-offset-4">Privacy</NuxtLink>
      </p>
    </section>
  </div>
</template>
