<script setup lang="ts">
usePageSeo('Glossary', 'Plain-language meanings of common mobile money, technology, website and laundry words.')

const terms: { term: string; meaning: string; topic: 'Money' | 'Technology' | 'Online' | 'Laundry' }[] = [
  { term: 'Agent', meaning: 'A person or shop authorised to provide mobile money or banking services on behalf of a provider.', topic: 'Money' },
  { term: 'Backup', meaning: 'A second copy of your files, kept somewhere else, so you can get them back if something goes wrong.', topic: 'Technology' },
  { term: 'Bleach', meaning: 'A strong cleaning agent that can whiten or damage fabric. A crossed triangle on a label means do not use it.', topic: 'Laundry' },
  { term: 'Care label', meaning: 'The small label on clothes and fabrics with symbols showing how to wash, dry and iron them.', topic: 'Laundry' },
  { term: 'Cloud storage', meaning: 'Saving files on a company’s computers over the internet, so you can reach them from other devices.', topic: 'Technology' },
  { term: 'Confirmation message', meaning: 'The text you receive after a transaction, showing the amount and who it went to or came from.', topic: 'Money' },
  { term: 'Domain name', meaning: 'Your web address, such as yourbusiness.com. It is registered for a period and has to be renewed.', topic: 'Online' },
  { term: 'Float', meaning: 'The money an agent keeps available to complete customers’ transactions.', topic: 'Money' },
  { term: 'Hosting', meaning: 'The service that keeps your website’s files online so that people can visit it.', topic: 'Online' },
  { term: 'Mobile-friendly', meaning: 'A website that is easy to read and use on a phone.', topic: 'Online' },
  { term: 'Paybill', meaning: 'An M-Pesa business number used to pay a company, usually together with an account number.', topic: 'Money' },
  { term: 'PIN', meaning: 'The secret number that protects your money. Never share it with anyone.', topic: 'Money' },
  { term: 'RAM', meaning: 'A computer’s short-term memory. More of it helps a computer do several things at once.', topic: 'Technology' },
  { term: 'SIM swap fraud', meaning: 'When a criminal moves your phone number to their own SIM to get your messages and codes. Tell your provider at once if your phone suddenly loses service without reason.', topic: 'Money' },
  { term: 'SSD', meaning: 'A fast kind of storage with no moving parts. It can make an older computer feel much quicker.', topic: 'Technology' },
  { term: 'Statement', meaning: 'A list of your transactions over a period.', topic: 'Money' },
  { term: 'Surge protector', meaning: 'A device that helps shield equipment from sudden jumps in electrical power.', topic: 'Technology' },
  { term: 'Till number', meaning: 'An M-Pesa number used to pay a shop for goods or services.', topic: 'Money' },
  { term: 'Tumble dry', meaning: 'Drying in a machine that turns the load in warm air. A square with a circle on a care label refers to it.', topic: 'Laundry' },
  { term: 'Update', meaning: 'A newer version of software that fixes faults or closes security holes.', topic: 'Technology' }
]

const query = ref('')
const topic = ref<'All' | (typeof terms)[number]['topic']>('All')
const topics = ['All', 'Money', 'Technology', 'Online', 'Laundry'] as const
const shown = computed(() => {
  const q = query.value.trim().toLowerCase()
  return terms.filter(t => (topic.value === 'All' || t.topic === topic.value) && (!q || `${t.term} ${t.meaning}`.toLowerCase().includes(q)))
})

useJsonLd('glossary', {
  '@context': 'https://schema.org',
  '@type': 'DefinedTermSet',
  name: 'ELLLATECH glossary',
  hasDefinedTerm: terms.map(t => ({ '@type': 'DefinedTerm', name: t.term, description: t.meaning }))
})
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap py-12 sm:py-16">
        <Breadcrumbs :items="[{ label: 'Guides', to: '/guides/' }, { label: 'Glossary' }]" />
        <h1 class="mt-5 max-w-3xl text-4xl sm:text-5xl">Words made simple</h1>
        <p class="mt-4 max-w-2xl text-lg text-ink-soft">Short, plain meanings for the words you meet in mobile money, technology, websites and laundry.</p>
        <label for="term-search" class="sr-only">Search the glossary</label>
        <input id="term-search" v-model="query" type="search" placeholder="Search a word, for example Paybill" class="mt-7 h-13 w-full max-w-xl rounded-full border-2 border-field bg-white px-6 py-3 text-base text-ink focus:border-deep focus:outline-none" />
      </div>
    </section>

    <section class="wrap py-12 sm:py-16">
      <div class="flex flex-wrap gap-2" role="group" aria-label="Topic">
        <button v-for="t in topics" :key="t" type="button" class="min-h-11 rounded-full border-2 px-5 py-2 font-semibold transition" :class="topic === t ? 'border-deep bg-deep text-white' : 'border-line text-deep hover:border-soft'" :aria-pressed="topic === t" @click="topic = t">{{ t }}</button>
      </div>
      <p class="mt-5 text-sm text-ink-soft" aria-live="polite">{{ shown.length }} {{ shown.length === 1 ? 'word' : 'words' }}</p>
      <dl class="mt-3 grid gap-4 md:grid-cols-2">
        <div v-for="t in shown" :key="t.term" class="card p-5">
          <dt class="flex items-center justify-between gap-3">
            <span class="text-xl font-bold text-night">{{ t.term }}</span>
            <span class="rounded-full bg-mist px-3 py-1 text-xs font-bold text-purple">{{ t.topic }}</span>
          </dt>
          <dd class="mt-2 text-ink-soft">{{ t.meaning }}</dd>
        </div>
      </dl>
      <p v-if="!shown.length" class="card mt-4 p-6 text-ink-soft">No word matches. Try a shorter search, or send us a message and we will explain it.</p>
    </section>

    <CtaBand title="Still not sure?" text="Ask us. We will explain it in plain language." />
  </div>
</template>
