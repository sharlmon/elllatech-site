<script setup lang="ts">
const { user, logout } = useStaff()
const base = useRuntimeConfig().app.baseURL
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-line bg-white">
    <div class="wrap flex h-14 items-center gap-3">
      <NuxtLink to="/staff/" class="flex shrink-0 items-center gap-2" aria-label="Bookings">
        <img :src="`${base}brand/ELLLATECH-symbol.svg`" alt="" width="36" height="36" class="h-9 w-9" />
        <span class="hidden font-extrabold text-night sm:inline">Staff</span>
      </NuxtLink>
      <nav v-if="user" class="-mr-2 ml-1 flex min-w-0 gap-0.5 overflow-x-auto text-sm font-semibold sm:ml-2 sm:gap-1">
        <NuxtLink to="/staff/" class="rounded-full px-3 py-1.5 hover:bg-mist">Carpets</NuxtLink>
        <NuxtLink to="/staff/repairs/" class="rounded-full px-3 py-1.5 hover:bg-mist">Repairs</NuxtLink>
        <NuxtLink to="/staff/orders/" class="rounded-full px-3 py-1.5 hover:bg-mist">Orders</NuxtLink>
        <NuxtLink to="/staff/products/" class="rounded-full px-3 py-1.5 hover:bg-mist">Products</NuxtLink>
        <NuxtLink to="/staff/settings/" class="rounded-full px-3 py-1.5 hover:bg-mist">Prices</NuxtLink>
      </nav>
      <div v-if="user" class="ml-auto flex shrink-0 items-center gap-3 text-sm">
        <span class="hidden text-ink-soft sm:inline">{{ user.username }}</span>
        <button type="button" class="rounded-full border border-line px-3 py-1.5 whitespace-nowrap font-semibold text-night hover:bg-mist" @click="logout">Sign out</button>
      </div>
    </div>
  </header>
</template>
