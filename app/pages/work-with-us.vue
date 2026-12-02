<script setup lang="ts">
const contact = useContact()
usePageSeo('Work with us', 'Partner or work with ELLLATECH Horizon Limited in Kenya: suppliers, business partners and people who want to join us can get in touch.')

const ways = [
  { icon: 'digital', title: 'Business partners', text: 'You run a business and see a way we could work together, in any of our four lines of work.' },
  { icon: 'ict', title: 'Suppliers', text: 'You supply ICT accessories, laundry materials or other things we use.' },
  { icon: 'check', title: 'People who want to join', text: 'We do not list openings here yet. If you would like to work with us, you are welcome to introduce yourself.' }
]
const include = ['Your name and how to reach you', 'What you do, or what you would like to do with us', 'Where you are based', 'Anything we should know, in a few short lines']
const message = 'Hello ELLLATECH, I would like to work or partner with you.'
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2">
        <div>
          <p class="eyebrow">Work with us</p>
          <h1 class="mt-2 text-4xl sm:text-5xl">Let us grow together</h1>
          <p class="mt-4 max-w-xl text-lg text-ink-soft">Whether you want to partner with us, supply us or join us, we would like to hear from you.</p>
          <div class="mt-8 flex flex-col gap-3 sm:flex-row">
            <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(message)" target="_blank" rel="noopener" class="btn btn-primary"><Icon name="whatsapp" :size="20" /> Message us</a>
            <NuxtLink v-else to="/contact/" class="btn btn-primary">Contact us <Icon name="arrow" :size="18" /></NuxtLink>
          </div>
        </div>
        <div class="relative aspect-[4/3] overflow-hidden rounded-[2rem] rounded-tr-[7rem] shadow-xl shadow-deep/15">
          <Photo name="digital-4" priority sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
      </div>
    </section>

    <section class="wrap py-14 sm:py-20">
      <h2 class="text-3xl sm:text-4xl">Three ways to get in touch</h2>
      <ul class="mt-8 grid gap-5 md:grid-cols-3">
        <li v-for="(w, i) in ways" :key="w.title" v-reveal="i * 90" class="card p-6">
          <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender text-night"><Icon :name="w.icon" :size="26" /></span>
          <h3 class="mt-4 text-xl">{{ w.title }}</h3>
          <p class="mt-2 text-ink-soft">{{ w.text }}</p>
        </li>
      </ul>
    </section>

    <section class="bg-mist">
      <div class="wrap grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
        <div v-reveal class="relative aspect-[4/3] overflow-hidden rounded-[2rem]"><Photo name="people-1" /></div>
        <div>
          <h2 class="text-3xl sm:text-4xl">What to include in your message</h2>
          <ul class="mt-6 space-y-3">
            <li v-for="x in include" :key="x" class="flex gap-3 text-lg">
              <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-deep text-white"><Icon name="check" :size="17" /></span>
              <span>{{ x }}</span>
            </li>
          </ul>
          <p class="mt-5 text-ink-soft">Please do not send identity numbers, bank details or passwords. We will never ask for your M-Pesa or bank PIN.</p>
        </div>
      </div>
    </section>

    <CtaBand title="Say hello" text="A short message is enough to start the conversation." :message="message" />
  </div>
</template>
