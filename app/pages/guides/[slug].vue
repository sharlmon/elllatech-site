<script setup lang="ts">
import { GUIDES, guideBySlug } from '~/data/guides'
import { serviceBySlug } from '~/data/services'

const route = useRoute()
const guide = guideBySlug(String(route.params.slug))
if (!guide) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

const service = serviceBySlug(guide.service)!
const site = useSiteUrl()
// Guides about the same service come first.
const others = GUIDES.filter(g => g.slug !== guide.slug)
  .sort((x, y) => Number(y.service === guide.service) - Number(x.service === guide.service))
  .slice(0, 3)
const published = new Date(guide.published).toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' })

usePageSeo(guide.title, guide.summary)

// How far down the guide the reader is.
const article = ref<HTMLElement | null>(null)
const progress = ref(0)
onMounted(() => {
  const update = () => {
    const el = article.value
    if (!el) return
    const r = el.getBoundingClientRect()
    const total = r.height - window.innerHeight * 0.6
    progress.value = Math.min(1, Math.max(0, (window.innerHeight * 0.3 - r.top) / Math.max(total, 1)))
  }
  update()
  window.addEventListener('scroll', update, { passive: true })
  onBeforeUnmount(() => window.removeEventListener('scroll', update))
})
const anchor = (i: number) => `step-${i + 1}`
useJsonLd('article', {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: guide.title,
  description: guide.summary,
  datePublished: guide.published,
  author: { '@type': 'Organization', name: 'ELLLATECH Horizon Limited' },
  publisher: { '@type': 'Organization', name: 'ELLLATECH Horizon Limited' },
  ...(site ? { image: `${site}/photos/${guide.photo}.jpg`, mainEntityOfPage: `${site}/guides/${guide.slug}/` } : {})
})
</script>

<template>
  <div v-if="guide">
    <div class="fixed inset-x-0 top-16 z-30 h-1" aria-hidden="true"><div class="h-full origin-left bg-horizon" :style="{ transform: `scaleX(${progress})` }" /></div>
    <section class="hero">
      <div class="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Breadcrumbs :items="[{ label: 'Guides', to: '/guides/' }, { label: service.short }]" />
          <h1 class="mt-5 text-4xl sm:text-5xl">{{ guide.title }}</h1>
          <p class="mt-4 max-w-xl text-lg text-ink-soft">{{ guide.intro }}</p>
          <p class="mt-5 text-sm font-semibold text-purple">{{ published }} · {{ guide.minutes }} min read</p>
        </div>
        <div class="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-xl shadow-deep/15">
          <Photo :name="guide.photo" priority sizes="(min-width: 1024px) 45vw, 100vw" />
        </div>
      </div>
    </section>

    <section class="wrap grid gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_20rem]">
      <article ref="article" class="max-w-2xl">
        <nav aria-label="In this guide" class="mb-10 rounded-3xl bg-mist p-6">
          <p class="eyebrow">In this guide</p>
          <ol class="mt-3 space-y-2">
            <li v-for="(s, i) in guide.sections" :key="s.heading"><a :href="`#${anchor(i)}`" class="font-semibold text-deep hover:underline">{{ i + 1 }}. {{ s.heading }}</a></li>
          </ol>
        </nav>
        <div v-for="(s, i) in guide.sections" :id="anchor(i)" :key="s.heading" class="mb-10">
          <h2 class="flex items-start gap-3 text-2xl">
            <span class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-deep text-base font-bold text-white">{{ i + 1 }}</span>
            {{ s.heading }}
          </h2>
          <p v-for="t in s.text" :key="t" class="mt-3 text-lg text-ink-soft">{{ t }}</p>
          <ul v-if="s.points" class="mt-3 space-y-2">
            <li v-for="p in s.points" :key="p" class="flex gap-3 text-lg text-ink-soft">
              <span class="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lavender text-night"><Icon name="check" :size="15" /></span>
              <span>{{ p }}</span>
            </li>
          </ul>
        </div>
      </article>

      <aside class="lg:sticky lg:top-24 lg:self-start">
        <div class="card overflow-hidden">
          <div class="aspect-[16/10] overflow-hidden"><Photo :name="service.photo" sizes="20rem" /></div>
          <div class="p-6">
            <p class="eyebrow">Need help?</p>
            <h2 class="mt-1 text-xl">{{ service.name }}</h2>
            <p class="mt-2 text-ink-soft">{{ service.summary }}</p>
            <NuxtLink :to="`/quote/?service=${service.slug}`" class="btn btn-primary mt-5 w-full">Get a quote <Icon name="arrow" :size="18" /></NuxtLink>
            <NuxtLink :to="`/services/${service.slug}/`" class="mt-3 inline-flex items-center gap-2 font-bold text-deep">About this service <Icon name="arrow" :size="18" /></NuxtLink>
          </div>
        </div>
      </aside>
    </section>

    <section class="bg-mist">
      <div class="wrap py-12 sm:py-16">
        <h2 class="text-2xl sm:text-3xl">More guides</h2>
        <div class="mt-6 grid gap-5 md:grid-cols-3">
          <NuxtLink v-for="g in others" :key="g.slug" :to="`/guides/${g.slug}/`" class="card group overflow-hidden bg-white hover:border-soft">
            <div class="aspect-[16/9] overflow-hidden"><Photo :name="g.photo" class="transition duration-500 group-hover:scale-105" sizes="(min-width: 768px) 33vw, 100vw" /></div>
            <div class="p-5">
              <p class="text-sm font-semibold text-purple">{{ g.minutes }} min read</p>
              <h3 class="mt-1 text-lg">{{ g.title }}</h3>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <CtaBand :message="service.message" />
  </div>
</template>
