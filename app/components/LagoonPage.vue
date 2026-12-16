<script setup lang="ts">
// The frame of every page where someone does something: a way back, a plain heading, then the form.
// One column, no boxes around it, so the fields are what you see first. `width` is "narrow" for short
// forms such as signing in.
defineProps<{ eyebrow?: string, service?: string, width?: 'narrow' | 'wide' }>()
</script>

<template>
  <div class="lagoon task" :data-service="service">
    <div class="lagoon-width" :class="width && `task--${width}`">
      <NuxtLink class="lagoon-back" to="/"><Icon name="arrow-left" :size="19" /> All services</NuxtLink>
      <div class="lagoon-layout">
        <div class="lagoon-intro">
          <p v-if="eyebrow" class="lagoon-caption">{{ eyebrow }}</p>
          <slot name="intro" />
        </div>
        <div class="lagoon-content"><slot /></div>
      </div>
    </div>
  </div>
</template>
