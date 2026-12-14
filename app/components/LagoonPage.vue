<script setup lang="ts">
defineProps<{ eyebrow: string, icon: string, service?: string }>()
const base = useRuntimeConfig().app.baseURL
</script>

<template>
  <div class="lagoon task" :data-service="service">
    <div class="lagoon-width">
      <NuxtLink class="lagoon-back" to="/"><Icon name="arrow-left" :size="19" /> All services</NuxtLink>
      <div class="lagoon-layout">
        <div class="lagoon-intro">
          <div class="task-title">
            <div class="lagoon-caption"><Icon :name="icon" :size="22" />{{ eyebrow }}</div>
            <slot name="intro" />
          </div>
          <div v-if="icon === 'carpet' || icon === 'wrench'" class="task-photo" aria-hidden="true">
            <img v-if="icon === 'carpet'" :src="sunwashMedia(base, 'phone', 'webp')" alt="" />
            <Photo v-else name="ict-1" sizes="(min-width: 840px) 35vw, 30vw" />
          </div>
        </div>
        <div class="lagoon-content"><slot /></div>
      </div>
    </div>
  </div>
</template>
