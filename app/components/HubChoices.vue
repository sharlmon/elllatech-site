<script setup lang="ts">
// The counter question's answers: one grouped list of the four everyday services, each row a large
// tap target. Used on the home page and the QR landing page.
import { HUB_CHOICES } from '~/data/scan'

defineProps<{ dark?: boolean }>()
</script>

<template>
  <div>
    <ul class="grid grid-cols-2 gap-3">
      <li v-for="c in HUB_CHOICES" :key="c.key">
        <NuxtLink :to="c.to" class="tile h-full">
          <span class="tile__icon"><Icon :name="c.icon" :size="24" /></span>
          <span class="block">
            <span class="block text-[1.02rem] font-semibold leading-tight text-night">{{ c.title }}</span>
            <span class="mt-1 hidden text-sm leading-snug text-ink-soft sm:block">{{ c.text }}</span>
          </span>
        </NuxtLink>
      </li>
    </ul>
    <NuxtLink to="/for-business/" class="mt-3 flex min-h-14 items-center gap-3 rounded-2xl px-4 py-2 font-semibold" :class="dark ? 'bg-white/10 text-white hover:bg-white/15' : 'bg-grouped text-night hover:bg-mist'">
      <Icon name="digital" :size="22" :class="dark ? 'text-horizon' : 'text-deep'" />
      <span class="flex-1">Run a business? Websites and digital tools</span>
      <Icon name="chevron-right" :size="18" :class="dark ? 'text-lavender' : 'text-ink-soft'" />
    </NuxtLink>
  </div>
</template>
