<script setup lang="ts">
usePageSeo('Privacy', 'How ELLLATECH Horizon Limited handles your information when you use this website or contact us.')
const contact = useContact()
</script>

<template>
  <div>
    <section class="bg-mist">
      <div class="wrap py-12 sm:py-16">
        <p class="eyebrow">Privacy</p>
        <h1 class="mt-2 text-4xl sm:text-5xl">Your information</h1>
        <p class="mt-4 max-w-2xl text-lg text-ink-soft">A short, plain explanation of what happens to your information when you use this website or contact us.</p>
      </div>
    </section>

    <section class="wrap max-w-3xl space-y-8 py-12 text-lg sm:py-16">
      <div>
        <h2 class="text-2xl">This website</h2>
        <p class="mt-2 text-ink-soft">This website does not have accounts or forms that send your details to us, and we do not use advertising or tracking cookies. The quote page only writes a message on your own device; nothing leaves it until you choose to send it yourself.</p>
        <p class="mt-2 text-ink-soft">The site is hosted by GitHub Pages, which may keep basic technical logs, such as the address your device connects from, as any web host does.</p>
      </div>
      <div>
        <h2 class="text-2xl">When you contact us</h2>
        <p class="mt-2 text-ink-soft">If you message or call us, we receive the details you choose to share, such as your phone number, your name and what you need. We use them to reply to you and to do the work you ask for.</p>
      </div>
      <div>
        <h2 class="text-2xl">Your PIN and passwords</h2>
        <p class="mt-2 text-ink-soft">Never share your M-Pesa or bank PIN, or any password, with anyone, including us. We will never ask for them.</p>
      </div>
      <div>
        <h2 class="text-2xl">Questions or requests</h2>
        <p class="mt-2 text-ink-soft">
          To ask what we hold about you, or to ask us to correct or delete it, contact us
          <template v-if="contact.hasWhatsapp || contact.hasPhone || contact.hasEmail">using the details on the <NuxtLink to="/contact/" class="font-semibold text-deep underline">contact page</NuxtLink>.</template>
          <template v-else>once our contact details are published on the <NuxtLink to="/contact/" class="font-semibold text-deep underline">contact page</NuxtLink>.</template>
        </p>
      </div>
      <p class="text-base text-ink-soft">ELLLATECH HORIZON LIMITED. Last updated December 2026.</p>
    </section>
  </div>
</template>
