<script setup lang="ts">
// A short Kiswahili page for visitors who prefer it. The owners (or a fluent colleague) should read
// it before the site goes public.
import { SERVICES } from '~/data/services'

const contact = useContact()
usePageSeo('ELLLATECH kwa Kiswahili', 'Kufua nguo na kuosha mazulia, huduma za M-Pesa na wakala wa benki, vifaa na ukarabati wa TEHAMA, na suluhisho za kidijitali, nchini Kenya.')
useSeoMeta({ ogLocale: 'sw_KE' })

const maelezo: Record<string, { jina: string; maelezo: string; ujumbe: string }> = {
  laundry: { jina: 'Kufua nguo na kuosha mazulia', maelezo: 'Tunaosha mazulia kwa mashine na kufua nguo za kawaida.', ujumbe: 'Habari ELLLATECH, ningependa kujua bei ya kufua nguo au kuosha zulia.' },
  fintech: { jina: 'Huduma za kifedha', maelezo: 'Huduma za M-Pesa na wakala wa benki.', ujumbe: 'Habari ELLLATECH, ningependa kuuliza kuhusu huduma za M-Pesa na benki.' },
  ict: { jina: 'Vifaa na ukarabati wa TEHAMA', maelezo: 'Vifaa vya TEHAMA, na ukarabati pale kifaa kinapoharibika.', ujumbe: 'Habari ELLLATECH, ninahitaji kifaa au ukarabati.' },
  digital: { jina: 'Suluhisho za kidijitali', maelezo: 'Tunasaidia biashara kuingia mtandaoni na kutumia zana rahisi za kidijitali.', ujumbe: 'Habari ELLLATECH, ningependa kuzungumza kuhusu suluhisho za kidijitali kwa biashara yangu.' }
}
const hatua = [
  { jina: 'Tutumie ujumbe', maelezo: 'Tuambie huduma unayohitaji, pamoja na maelezo mafupi.' },
  { jina: 'Tunathibitisha', maelezo: 'Tunakupa maelezo na bei iliyo wazi kabla ya kuanza kazi.' },
  { jina: 'Tunakamilisha', maelezo: 'Tunafanya kazi na kukujulisha ikiwa tayari.' }
]
</script>

<template>
  <div lang="sw">
    <section class="hero">
      <div class="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2">
        <div>
          <p class="eyebrow">ELLLATECH · Kenya</p>
          <h1 class="mt-2 text-4xl sm:text-5xl">Huduma nne, jina moja unaloweza kuamini</h1>
          <p class="mt-4 max-w-xl text-lg text-ink-soft">ELLLATECH HORIZON LIMITED inatoa huduma za kufua nguo na kuosha mazulia, M-Pesa na wakala wa benki, vifaa na ukarabati wa TEHAMA, na suluhisho za kidijitali kwa biashara.</p>
          <div class="mt-8 flex flex-col gap-3 sm:flex-row">
            <a v-if="contact.hasWhatsapp" :href="contact.whatsapp('Habari ELLLATECH, ningependa kuuliza kuhusu huduma zenu.')" target="_blank" rel="noopener" class="btn btn-primary"><Icon name="whatsapp" :size="20" /> Tuandikie WhatsApp</a>
            <NuxtLink v-else to="/contact/" class="btn btn-primary">Wasiliana nasi <Icon name="arrow" :size="18" /></NuxtLink>
            <NuxtLink to="/" class="btn btn-outline" lang="en">Read in English</NuxtLink>
          </div>
        </div>
        <div class="relative aspect-[4/3] overflow-hidden rounded-[2rem] rounded-tr-[7rem] shadow-xl shadow-deep/15">
          <Photo name="team-1" priority sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
      </div>
    </section>

    <section class="wrap py-14 sm:py-20">
      <h2 class="text-3xl sm:text-4xl">Huduma zetu</h2>
      <div class="mt-8 grid gap-6 sm:grid-cols-2">
        <article v-for="s in SERVICES" :key="s.slug" class="card overflow-hidden">
          <div class="aspect-[16/9] overflow-hidden"><Photo :name="s.photo2" sizes="(min-width: 640px) 50vw, 100vw" /></div>
          <div class="p-6">
            <h3 class="text-2xl">{{ maelezo[s.slug]!.jina }}</h3>
            <p class="mt-2 text-ink-soft">{{ maelezo[s.slug]!.maelezo }}</p>
            <a v-if="contact.hasWhatsapp" :href="contact.whatsapp(maelezo[s.slug]!.ujumbe)" target="_blank" rel="noopener" class="mt-4 inline-flex items-center gap-2 font-bold text-deep">Uliza bei <Icon name="arrow" :size="18" /></a>
            <NuxtLink v-else :to="`/services/${s.slug}/`" class="mt-4 inline-flex items-center gap-2 font-bold text-deep">Maelezo zaidi (kwa Kiingereza) <Icon name="arrow" :size="18" /></NuxtLink>
          </div>
        </article>
      </div>
    </section>

    <section class="bg-mist">
      <div class="wrap py-14 sm:py-20">
        <h2 class="text-3xl sm:text-4xl">Jinsi tunavyofanya kazi</h2>
        <ol class="mt-8 grid gap-5 md:grid-cols-3">
          <li v-for="(h, i) in hatua" :key="h.jina" class="rounded-3xl bg-white p-6">
            <span class="flex h-11 w-11 items-center justify-center rounded-full bg-deep text-lg font-bold text-white">{{ i + 1 }}</span>
            <h3 class="mt-4 text-xl">{{ h.jina }}</h3>
            <p class="mt-2 text-ink-soft">{{ h.maelezo }}</p>
          </li>
        </ol>
        <p class="mt-8 rounded-3xl bg-night p-6 text-lg text-white">Usimpe mtu yeyote PIN yako ya M-Pesa au ya benki, hata sisi.</p>
        <p class="mt-5 text-ink-soft">Sehemu nyingine za tovuti hii ziko kwa Kiingereza.</p>
      </div>
    </section>
  </div>
</template>
