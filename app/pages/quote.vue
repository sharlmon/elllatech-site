<script setup lang="ts">
import { SERVICES } from '~/data/services'

const contact = useContact()
usePageSeo('Get a quote', 'Tell ELLLATECH what you need, pick a service and send us a ready-made message. We reply with the details and a clear price.')

// Nothing is sent from this page. It only writes the message; the visitor chooses to send it.
const slug = ref(SERVICES[0]!.slug)
// A link such as /quote/?service=ict starts with that service chosen.
useAddressValue('service', value => {
  if (SERVICES.some(s => s.slug === value)) slug.value = value
})
const name = ref('')
const details = ref('')
const copied = ref(false)

const service = computed(() => SERVICES.find(s => s.slug === slug.value) ?? SERVICES[0]!)
const message = computed(() => {
  // Lower-case only a leading capital word ("Fintech services"), and keep "ICT" as it is.
  const what = service.value.name.replace(/^([A-Z])([a-z])/, (_, a: string, b: string) => `${a.toLowerCase()}${b}`)
  const lines = [`Hello ELLLATECH, I would like a quote for ${what}.`]
  if (details.value.trim()) lines.push(details.value.trim())
  if (name.value.trim()) lines.push(`My name is ${name.value.trim()}.`)
  return lines.join('\n')
})
const link = computed(() => contact.whatsapp(message.value))

async function copy() {
  try {
    await navigator.clipboard.writeText(message.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 2500)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap py-12 sm:py-16">
        <p class="eyebrow">Get a quote</p>
        <h1 class="mt-2 text-4xl sm:text-5xl">Tell us what you need</h1>
        <p class="mt-4 max-w-2xl text-lg text-ink-soft">Choose a service, add a few details, and we will write the message for you. You send it, and we reply with the details and a clear price.</p>
      </div>
    </section>

    <section class="wrap grid gap-8 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr]">
      <form class="card space-y-6 p-6 sm:p-8" @submit.prevent>
        <fieldset>
          <legend class="text-lg font-bold text-night">1. Which service?</legend>
          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <label
              v-for="s in SERVICES"
              :key="s.slug"
              class="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 transition has-[:checked]:border-deep has-[:checked]:bg-mist has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-soft"
              :class="slug === s.slug ? 'border-deep' : 'border-line hover:border-soft'"
            >
              <input v-model="slug" type="radio" name="service" :value="s.slug" class="sr-only" />
              <Icon :name="s.icon" :size="24" class="shrink-0 text-purple" />
              <span class="font-semibold text-night">{{ s.name }}</span>
            </label>
          </div>
        </fieldset>

        <div>
          <label for="details" class="text-lg font-bold text-night">2. What do you need?</label>
          <textarea
            id="details"
            v-model="details"
            rows="4"
            class="mt-3 w-full rounded-2xl border-2 border-field p-4 text-base text-ink placeholder:text-ink-soft/70 focus:border-deep focus:outline-none"
            placeholder="For example: two rugs and a duvet, a laptop that will not start, a website for my shop..."
          />
        </div>

        <div>
          <label for="name" class="text-lg font-bold text-night">3. Your name <span class="font-normal text-ink-soft">(optional)</span></label>
          <input id="name" v-model="name" type="text" autocomplete="given-name" class="mt-3 h-12 w-full rounded-2xl border-2 border-field px-4 text-base text-ink focus:border-deep focus:outline-none" />
        </div>
      </form>

      <aside class="lg:sticky lg:top-24 lg:self-start">
        <div class="card overflow-hidden">
          <div class="aspect-[16/9] overflow-hidden bg-mist"><Photo :name="service.photo" sizes="(min-width: 1024px) 40vw, 100vw" /></div>
          <div class="p-6">
            <p class="eyebrow">Your message</p>
            <p class="mt-3 whitespace-pre-line rounded-2xl bg-mist p-4 text-ink" data-test="message">{{ message }}</p>
            <div class="mt-5 flex flex-col gap-3">
              <a v-if="contact.hasWhatsapp" :href="link" target="_blank" rel="noopener" class="btn btn-primary"><Icon name="whatsapp" :size="20" /> Send on WhatsApp</a>
              <button type="button" class="btn btn-outline" @click="copy">{{ copied ? 'Copied' : 'Copy message' }}</button>
            </div>
            <p v-if="!contact.hasAny" class="mt-4 text-sm text-ink-soft">Our contact details are coming soon. You can copy the message now and send it when they are up.</p>
            <p class="mt-4 text-sm text-ink-soft">Nothing is sent from this page. The message only goes out when you send it yourself.</p>
          </div>
        </div>
      </aside>
    </section>
  </div>
</template>
