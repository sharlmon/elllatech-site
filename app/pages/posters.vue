<script setup lang="ts">
// Printable A4 QR posters, one per spot in app/data/scan.ts. Not linked from the site and not indexed.
// Make the codes with `pnpm qr`, then open /posters/ and print (A4, no margins, background graphics on).
import qr from '../../public/qr/base.json'
import { HUB_CHOICES, scanLabel } from '~/data/scan'

const contact = useContact()
const base = useRuntimeConfig().app.baseURL
const shortUrl = `${qr.base.replace(/^https?:\/\//, '')}/karibu/`
// The real domain is not live yet while the codes point at the github.io test address.
const preview = qr.base.includes('github.io')

usePageSeo('QR posters', 'Printable QR posters for ELLLATECH.')
useSeoMeta({ robots: 'noindex, nofollow' })
useHead({ style: [{ innerHTML: '@page { size: A4 portrait; margin: 0 }' }] })
</script>

<template>
  <div class="bg-[#dfe9f3] py-8 print:bg-white print:py-0">
    <p class="no-print wrap mb-6 max-w-[210mm] text-sm text-ink-soft">
      One poster per spot. Print on A4 with no margins and background graphics switched on.
      <strong v-if="preview" class="text-red-700">These codes point at the test address: make them again with the real domain before printing.</strong>
    </p>
    <article
      v-for="code in qr.spots"
      :key="code"
      class="poster relative mx-auto mb-8 flex h-[297mm] w-[210mm] flex-col overflow-hidden bg-white shadow-xl print:mb-0 print:shadow-none"
    >
      <div class="flex flex-1 flex-col items-center px-[16mm] pt-[14mm] text-center">
        <div class="flex h-[50mm] w-[118mm] shrink-0 items-center overflow-hidden">
          <img :src="`${base}brand/ELLLATECH-detailed.svg`" alt="ELLLATECH Horizon Limited" class="w-full" />
        </div>
        <h1 class="mt-[8mm] text-[17mm] !font-extrabold !leading-none">What do you need today?</h1>

        <ul class="mt-[8mm] grid w-full grid-cols-2 gap-[4mm] text-left">
          <li v-for="c in HUB_CHOICES" :key="c.key" :data-service="c.key === 'pay' ? 'fintech' : c.key === 'wash' ? 'laundry' : 'ict'" class="flex items-center gap-[3.5mm] rounded-[5mm] bg-mist p-[4mm]">
            <span class="flex h-[13mm] w-[13mm] shrink-0 items-center justify-center rounded-[3.5mm] bg-deep text-white"><Icon :name="c.icon" :size="34" /></span>
            <span>
              <span class="block text-[5mm] font-extrabold leading-tight text-night">{{ c.title }}</span>
            </span>
          </li>
        </ul>

        <div class="mt-[9mm] flex items-center gap-[8mm]">
          <img :src="`${base}qr/${code}.svg`" :alt="`QR code for ${shortUrl}`" class="h-[72mm] w-[72mm] rounded-[4mm] border-[1.2mm] border-deep p-[1mm]" />
          <div class="text-left">
            <p class="text-[11mm] font-extrabold leading-none text-night">Scan me</p>
            <p class="mt-[5mm] max-w-[62mm] text-[4.2mm] leading-snug text-ink-soft">Point your phone camera at the code, or type<br /><strong class="break-all text-night">{{ shortUrl }}</strong></p>
          </div>
        </div>
      </div>

      <div class="mt-auto flex items-center justify-center gap-[8mm] bg-night px-[14mm] py-[7mm] text-[5mm] font-semibold text-white">
        <span v-if="contact.hasWhatsapp || contact.hasPhone" class="flex items-center gap-[2.5mm]"><Icon name="whatsapp" :size="26" /> {{ contact.phoneLabel }}</span>
        <span v-if="contact.hours" class="flex items-center gap-[2.5mm]"><Icon name="clock" :size="26" /> {{ contact.hours }}</span>
        <span v-if="!contact.hasWhatsapp && !contact.hasPhone && !contact.hours">M-Pesa · Accessories · Repairs · Carpet wash</span>
      </div>
      <span class="absolute bottom-[22mm] right-[6mm] text-[2.6mm] text-ink-soft/70">{{ scanLabel(code) }}<template v-if="preview"> · TEST ADDRESS, DO NOT PRINT</template></span>
    </article>
  </div>
</template>

<style scoped>
/* Scale the screen proof only. Printed cards retain their physical A4 dimensions. */
@media screen and (max-width: 840px) {
  .poster { zoom: min(1, tan(atan2(94vw, 210mm))) }
}
@media print {
  .poster {
    break-after: page;
  }
}
</style>
