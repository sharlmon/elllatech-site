<script setup lang="ts">
// The trail back up the site, also described for search engines once the real domain is set.
const props = defineProps<{ items: { label: string; to?: string }[] }>()
const site = useSiteUrl()
if (site) {
  useJsonLd('breadcrumbs', {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ label: 'Home', to: '/' }, ...props.items].map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      ...(item.to ? { item: `${site}${item.to}` } : {})
    }))
  })
}
</script>

<template>
  <nav aria-label="Breadcrumb">
    <ol class="flex flex-wrap items-center gap-2 text-sm font-semibold text-purple">
      <li v-for="(item, i) in items" :key="item.label" class="flex items-center gap-2">
        <span v-if="i" aria-hidden="true">/</span>
        <NuxtLink v-if="item.to && i < items.length - 1" :to="item.to" class="inline-flex min-h-11 items-center hover:text-deep">{{ item.label }}</NuxtLink>
        <span v-else class="text-night" aria-current="page">{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>
