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
    <template v-else-if="name === 'rug'">
      <path d="M6 20a4 4 0 1 1 4-4v4H6a2 2 0 1 1 2-2M4 12l10-8a4 4 0 0 1 6 4v4l3 1-9 8-4-1m0-4 10-8" />
    </template>
    <template v-else-if="name === 'bank'">
      <path d="M2 9l10-6 10 6zM3 21h18M5 12v6m5-6v6m4-6v6m5-6v6" />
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
    <!-- arrow pointing up and right: goes somewhere -->
    <template v-else-if="name === 'arrow-up-right'">
      <path d="M7 17L17 7M9 7h8v8" />
    </template>
    <template v-else-if="name === 'arrow-left'">
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </template>
    <template v-else-if="name === 'arrow-right'">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </template>
    <!-- price tag -->
    <template v-else-if="name === 'tag'">
      <path d="M3.5 12.2V4.5a1 1 0 011-1h7.7l8.3 8.3a1.5 1.5 0 010 2.1l-6.1 6.1a1.5 1.5 0 01-2.1 0z" />
      <circle cx="8" cy="8" r="1.4" />
    </template>
    <!-- open book -->
    <template v-else-if="name === 'book'">
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13" />
    </template>
    <!-- circled i -->
    <template v-else-if="name === 'info'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.8h.01" />
    </template>
    <!-- circled question mark -->
    <template v-else-if="name === 'question'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.6 9.5a2.5 2.5 0 014.8 1c0 1.7-2.4 2.2-2.4 3.7M12 17h.01" />
    </template>
    <!-- picture -->
    <template v-else-if="name === 'image'">
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M20.5 16l-5-5-9 8.5" />
    </template>
    <!-- two people -->
    <template v-else-if="name === 'users'">
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3.5 19c.6-3 2.8-4.7 5.5-4.7s4.9 1.7 5.5 4.7M15.5 5.6a3.2 3.2 0 010 5.8M17.5 14.6c1.6.6 2.7 2.1 3 4.4" />
    </template>
    <!-- checklist -->
    <template v-else-if="name === 'list'">
      <path d="M10 7h10M10 12h10M10 17h10M4 7l1.2 1.2L7.5 6M4 12l1.2 1.2L7.5 11M4 17l1.2 1.2L7.5 16" />
    </template>
    <!-- globe: languages -->
    <template v-else-if="name === 'globe'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5z" />
    </template>
    <!-- house -->
    <template v-else-if="name === 'home'">
      <path d="M4 10.5L12 4l8 6.5V19a1 1 0 01-1 1h-4.5v-5.5h-5V20H5a1 1 0 01-1-1z" />
    </template>
    <!-- bar chart -->
    <template v-else-if="name === 'chart'">
      <path d="M4 20h16M7 16.5v-5M12 16.5V7M17 16.5v-8" />
    </template>
    <!-- box: products -->
    <template v-else-if="name === 'box'">
      <path d="M12 3.5l8 4v9l-8 4-8-4v-9zM4 7.5l8 4 8-4M12 11.5v9" />
    </template>
    <!-- sliders: settings and prices -->
    <template v-else-if="name === 'settings'">
      <path d="M5 7h8M17 7h2M5 17h2M11 17h8M15 5v4M9 15v4" />
    </template>
    <!-- door with arrow: sign out -->
    <template v-else-if="name === 'logout'">
      <path d="M14 4.5H6.5a1 1 0 00-1 1v13a1 1 0 001 1H14M10.5 12H20M16.5 8.5L20 12l-3.5 3.5" />
    </template>
    <!-- receipt: orders -->
    <template v-else-if="name === 'receipt'">
      <path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3zM9 8h6M9 11.5h6M9 15h3.5" />
    </template>
    <template v-else-if="name === 'user'">
      <circle cx="12" cy="8.5" r="3.7" />
      <path d="M4.8 20c.8-3.6 3.6-5.6 7.2-5.6s6.4 2 7.2 5.6" />
    </template>
  </svg>
</template>
