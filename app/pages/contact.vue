<script setup lang="ts">
import { SERVICES } from '~/data/services'

const contact = useContact()
usePageSeo('Contact', 'Contact ELLLATECH Horizon Limited about laundry and carpet wash, fintech services, ICT accessories and repair, or digital solutions.')
</script>

<template>
  <div>
    <section class="bg-mist">
      <div class="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2">
        <div>
          <p class="eyebrow">Contact</p>
          <h1 class="mt-2 text-4xl sm:text-5xl">Tell us what you need</h1>
          <p class="mt-4 max-w-xl text-lg text-ink-soft">Message or call us and we will reply with the details and a clear price.</p>
        </div>
        <div class="relative aspect-[16/10] overflow-hidden rounded-[2rem] shadow-xl shadow-deep/15">
          <Photo name="step-message" priority sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
      </div>
    </section>

    <section class="wrap grid gap-8 py-14 sm:py-16 lg:grid-cols-[1fr_1fr]">
      <div>
        <h2 class="text-3xl">Reach us</h2>
        <ul v-if="contact.hasAny" class="mt-6 space-y-4">
          <li v-if="contact.hasWhatsapp">
            <a :href="contact.whatsapp()" target="_blank" rel="noopener" class="card flex items-center gap-4 p-4 hover:border-soft">
              <span class="flex h-12 w-12 items-center justify-center rounded-full bg-lavender text-night"><Icon name="whatsapp" :size="24" /></span>
              <span><span class="block font-bold text-night">WhatsApp</span><span class="text-ink-soft">Message us, usually the fastest way</span></span>
            </a>
          </li>
          <li v-if="contact.hasPhone">
            <a :href="contact.phoneHref" class="card flex items-center gap-4 p-4 hover:border-soft">
              <span class="flex h-12 w-12 items-center justify-center rounded-full bg-lavender text-night"><Icon name="phone" :size="24" /></span>
              <span><span class="block font-bold text-night">Call</span><span class="text-ink-soft">{{ contact.phoneLabel }}</span></span>
            </a>
          </li>
          <li v-if="contact.hasEmail">
            <a :href="contact.emailHref" class="card flex items-center gap-4 p-4 hover:border-soft">
              <span class="flex h-12 w-12 items-center justify-center rounded-full bg-lavender text-night"><Icon name="mail" :size="24" /></span>
              <span><span class="block font-bold text-night">Email</span><span class="text-ink-soft">{{ contact.email }}</span></span>
            </a>
          </li>
          <li v-if="contact.hasAddress" class="card flex items-center gap-4 p-4">
            <span class="flex h-12 w-12 items-center justify-center rounded-full bg-lavender text-night"><Icon name="pin" :size="24" /></span>
            <span><span class="block font-bold text-night">Find us</span><span class="text-ink-soft">{{ contact.address }}</span></span>
          </li>
        </ul>
        <p v-else class="card mt-6 p-6 text-lg text-ink-soft">We are setting up our contact details. Please check back soon.</p>
      </div>

      <div>
        <h2 class="text-3xl">What do you need?</h2>
        <p class="mt-2 text-ink-soft">Pick a service and we will open a message to us with the right first line.</p>
        <ul class="mt-6 grid gap-3">
          <li v-for="s in SERVICES" :key="s.slug">
            <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(s.message)" target="_blank" rel="noopener" class="card flex items-center gap-4 p-4 hover:border-soft">
              <Icon :name="s.icon" :size="26" class="shrink-0 text-purple" />
              <span class="font-bold text-night">{{ s.name }}</span>
              <Icon name="arrow" :size="18" class="ml-auto text-purple" />
            </a>
            <NuxtLink v-else :to="`/services/${s.slug}/`" class="card flex items-center gap-4 p-4 hover:border-soft">
              <Icon :name="s.icon" :size="26" class="shrink-0 text-purple" />
              <span class="font-bold text-night">{{ s.name }}</span>
              <Icon name="arrow" :size="18" class="ml-auto text-purple" />
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>
