<!-- The top of the home page: one headline, the four things people come for, and an example of the
     booking ticket they can follow with a code. The ticket is an illustration, labelled as an example. -->
<script setup lang="ts">
const steps = [
  { label: 'Picked up from your door', state: 'done' },
  { label: 'Washed', state: 'done' },
  { label: 'Drying', state: 'now' },
  { label: 'Ready to come home', state: 'next' }
] as const
</script>

<template>
  <section class="home-hero">
    <div class="wrap grid items-center gap-14 pb-24 pt-14 lg:grid-cols-[1.12fr_0.88fr] lg:gap-10 lg:pb-32 lg:pt-24">
      <div>
        <p class="eyebrow">ELLLATECH Horizon Limited</p>
        <h1 class="mt-6 max-w-[13ch] text-[clamp(3rem,7.4vw,6.6rem)] !leading-[0.96]">Everything you need, at one counter.</h1>
        <p class="mt-7 max-w-xl text-lg leading-relaxed text-lavender sm:text-xl">
          M-Pesa and banking, phone repairs and accessories, carpet wash and laundry, and digital tools for your business. Book it, then follow it with a code.
        </p>
        <div class="mt-10 flex flex-wrap gap-3">
          <NuxtLink to="/book/carpet/" class="btn btn-accent">Book a carpet wash <Icon name="arrow-up-right" :size="18" /></NuxtLink>
          <NuxtLink to="/book/repair/" class="btn btn-glass">Book a repair</NuxtLink>
          <NuxtLink to="/help-me-choose/" class="btn btn-glass">Help me choose</NuxtLink>
        </div>
      </div>

      <aside class="ticket mx-auto w-full max-w-md" aria-label="An example of a booking you can follow">
        <div class="p-6 sm:p-7">
          <div class="flex items-center justify-between gap-3">
            <p class="text-xs font-semibold uppercase tracking-[0.2em] text-ink-soft">Example booking</p>
            <span class="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-deep">Carpet wash</span>
          </div>
          <p class="mt-5"><span class="code-chip text-xl sm:text-2xl">CW-7K3MPQ</span></p>
          <p class="mt-3 text-lg font-medium text-night">Two rugs, one large carpet</p>
          <ol class="mt-6" aria-label="Progress">
            <li v-for="s in steps" :key="s.label" class="ticket-step" :class="`ticket-step--${s.state}`">
              <span class="ticket-dot"><Icon v-if="s.state === 'done'" name="check" :size="12" /></span>
              <span class="flex-1" :class="s.state === 'next' ? 'text-ink-soft' : 'font-medium text-night'">
                {{ s.label }}
                <span v-if="s.state === 'now'" class="ml-2 rounded-full bg-night px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-white">Now</span>
              </span>
            </li>
          </ol>
        </div>
        <div class="ticket__perf" />
        <NuxtLink to="/track/" class="flex min-h-14 items-center justify-between gap-3 rounded-b-3xl px-6 py-4 font-semibold text-deep transition hover:bg-grouped sm:px-7">
          Follow your own booking <Icon name="arrow-up-right" :size="18" />
        </NuxtLink>
      </aside>
    </div>
    <div class="horizon-line" />
  </section>
</template>
