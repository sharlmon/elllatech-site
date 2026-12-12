<script setup lang="ts">
defineProps<{ eyebrow: string, icon: string, home?: boolean }>()
</script>

<template>
  <LagoonScene :class="{ 'lagoon-home': home }">
    <div class="lagoon-width">
      <NuxtLink v-if="!home" class="lagoon-back" to="/"><Icon name="arrow-left" :size="19" /> All services</NuxtLink>
      <div class="lagoon-layout">
        <div class="lagoon-intro">
          <div class="lagoon-caption"><Icon :name="icon" :size="21" />{{ eyebrow }}</div>
          <slot name="intro" />
          <div class="lagoon-bubbles" aria-hidden="true"><i /><i /><i /></div>
        </div>
        <div class="lagoon-content">
          <slot />
        </div>
      </div>
    </div>
  </LagoonScene>
</template>
