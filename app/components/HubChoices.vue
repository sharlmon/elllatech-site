<script setup lang="ts">
// The counter question's answers: one grouped list of the four everyday services, each row a large
// tap target with the Kiswahili name underneath. Used on the home page and the QR landing page.
import { HUB_CHOICES } from '~/data/scan'

defineProps<{ dark?: boolean }>()
</script>

<template>
  <div>
    <ul class="overflow-hidden rounded-3xl bg-white shadow-sm shadow-night/5" :class="dark ? '' : 'ring-1 ring-line'">
      <li v-for="(c, i) in HUB_CHOICES" :key="c.key" :class="i > 0 ? 'border-t border-line' : ''">
        <NuxtLink :to="c.to" class="group flex min-h-[4.75rem] items-center gap-4 px-4 py-3 transition-colors hover:bg-grouped active:bg-mist sm:px-5">
          <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-deep text-white"><Icon :name="c.icon" :size="26" /></span>
          <span class="min-w-0 flex-1">
            <span class="block text-lg font-bold leading-tight text-night">{{ c.title }}</span>
            <span lang="sw" class="block text-sm text-ink-soft">{{ c.sw }}</span>
          </span>
          <Icon name="chevron-right" :size="20" class="shrink-0 text-ink-soft" />
        </NuxtLink>
      </li>
    </ul>
    <NuxtLink to="/for-business/" class="mt-3 flex min-h-12 items-center gap-3 rounded-2xl px-4 py-2 font-semibold" :class="dark ? 'text-white hover:bg-white/10' : 'text-night hover:bg-white'">
      <Icon name="digital" :size="22" :class="dark ? 'text-horizon' : 'text-deep'" />
      <span class="flex-1">Run a business? Websites and digital tools <span lang="sw" :class="dark ? 'text-lavender' : 'text-ink-soft'">· Kwa biashara</span></span>
      <Icon name="chevron-right" :size="18" :class="dark ? 'text-lavender' : 'text-ink-soft'" />
    </NuxtLink>
  </div>
</template>
