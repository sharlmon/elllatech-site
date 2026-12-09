<!-- The four lines of work as a numbered index. Each row is one large link. -->
<script setup lang="ts">
import { SERVICES } from '~/data/services'
</script>

<template>
  <ol class="mt-12 sm:mt-16">
    <li v-for="(s, i) in SERVICES" :key="s.slug">
      <NuxtLink :to="`/services/${s.slug}/`" class="index-row">
        <span class="index-row__num" aria-hidden="true">0{{ i + 1 }}</span>
        <span class="min-w-0">
          <span class="index-row__name block">{{ s.name }}</span>
          <span class="mt-2 block max-w-md text-ink-soft lg:hidden">{{ s.summary }}</span>
        </span>
        <span class="hidden max-w-sm text-lg leading-relaxed text-ink-soft lg:block">{{ s.summary }}</span>
        <span class="index-row__photo"><Photo :name="s.photo2" sizes="208px" alt="" /></span>
        <span class="index-row__go" aria-hidden="true"><Icon name="arrow-right" :size="20" /></span>
      </NuxtLink>
    </li>
  </ol>
</template>
