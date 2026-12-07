<script setup lang="ts">
// Simple outline icons, drawn for this site. Decorative unless a label is given.
defineProps<{ name: string; size?: number; label?: string }>()
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    :width="size ?? 24"
    :height="size ?? 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
  >
    <!-- washing machine -->
    <template v-if="name === 'laundry'">
      <rect x="4" y="3" width="16" height="18" rx="3" />
      <circle cx="12" cy="13.5" r="4" />
      <path d="M8 6.5h.01M11 6.5h.01" />
      <path d="M10.2 13.5c.8-.9 2.2.9 3.6 0" />
    </template>
    <!-- phone with a coin -->
    <template v-else-if="name === 'fintech'">
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <circle cx="12" cy="11" r="3" />
      <path d="M12 9.6v2.8M10.9 10.5h1.6a.6.6 0 0 1 0 1.2h-1.2" />
      <path d="M11 18.5h2" />
    </template>
    <!-- laptop and spanner -->
    <template v-else-if="name === 'ict'">
      <rect x="4" y="5" width="16" height="11" rx="2" />
      <path d="M2.5 19.5h19" />
      <path d="M9.5 10l-1.8 1.4L9.5 12.8M14.5 10l1.8 1.4-1.8 1.4" />
    </template>
    <!-- connected nodes -->
    <template v-else-if="name === 'digital'">
      <circle cx="6" cy="6.5" r="2.2" />
      <circle cx="18" cy="6.5" r="2.2" />
      <circle cx="12" cy="17.5" r="2.2" />
      <path d="M8 7.8l2.7 7.6M16 7.8l-2.7 7.6M8.3 6.5h7.4" />
    </template>
    <!-- shopping bag -->
    <template v-else-if="name === 'bag'">
      <path d="M5 8h14l-1.2 12.5H6.2z" />
      <path d="M9 10.5V6.8a3 3 0 0 1 6 0v3.7" />
    </template>
    <!-- wrench -->
    <template v-else-if="name === 'wrench'">
      <path d="M14.7 6.3a4 4 0 0 0-5.3 5.2l-5.7 5.7a1.8 1.8 0 0 0 2.6 2.6l5.7-5.7a4 4 0 0 0 5.2-5.3l-2.5 2.5-2.3-.3-.3-2.3z" />
    </template>
    <!-- rolled carpet -->
    <template v-else-if="name === 'carpet'">
      <circle cx="7" cy="12" r="4.5" />
      <circle cx="7" cy="12" r="1.5" />
      <path d="M7 7.5h13v9H7M11.5 12h5.5" />
    </template>
    <template v-else-if="name === 'clock'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </template>
    <template v-else-if="name === 'shield'">
      <path d="M12 3l7 3v5.5c0 4.3-3 7.9-7 9.5-4-1.6-7-5.2-7-9.5V6z" />
      <path d="M9 12l2 2 4-4" />
    </template>
    <template v-else-if="name === 'whatsapp'">
      <path d="M3.5 20.5l1.2-4.1A8.5 8.5 0 1 1 8 19.5z" />
      <path d="M9 8.8c0 3 2.6 5.8 5.8 6 .6 0 1.3-.5 1.3-1.1l-1.7-.9-.9.6c-1-.4-2-1.4-2.4-2.4l.6-.9-.9-1.7c-.6 0-1.2.7-1.2 1.4z" />
    </template>
    <template v-else-if="name === 'phone'">
      <path d="M5 4h3.5l1.7 4.2-2.2 1.4a11 11 0 0 0 6.4 6.4l1.4-2.2L20 15.5V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />
    </template>
    <template v-else-if="name === 'mail'">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3.5 7l8.5 6 8.5-6" />
    </template>
    <template v-else-if="name === 'pin'">
      <path d="M12 21s7-5.6 7-11.2A7 7 0 0 0 5 9.8C5 15.4 12 21 12 21z" />
      <circle cx="12" cy="9.8" r="2.4" />
    </template>
    <template v-else-if="name === 'arrow'">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </template>
    <template v-else-if="name === 'check'">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </template>
    <template v-else-if="name === 'menu'">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </template>
    <template v-else-if="name === 'close'">
      <path d="M6 6l12 12M18 6L6 18" />
    </template>
    <template v-else-if="name === 'search'">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </template>
    <template v-else-if="name === 'chevron'">
      <path d="M6 9l6 6 6-6" />
    </template>
    <template v-else-if="name === 'chevron-right'">
      <path d="M9 6l6 6-6 6" />
    </template>
    <template v-else-if="name === 'plus'">
      <path d="M12 5v14M5 12h14" />
    </template>
  </svg>
</template>
