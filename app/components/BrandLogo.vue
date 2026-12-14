<script setup lang="ts">
const base = useRuntimeConfig().app.baseURL
</script>

<template>
  <span class="brand-art">
    <img :src="base + 'brand/ELLLATECH-detailed.svg'" width="1254" height="1254" alt="ELLLATECH Horizon Limited" />
  </span>
</template>
