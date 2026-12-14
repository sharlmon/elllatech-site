<script setup lang="ts">
// Replace the six public/lagoon/sunwash-* files together. See docs/SUNWASH_MEDIA.md.
const base = useRuntimeConfig().app.baseURL
const media = (cut: 'phone' | 'desktop', ext: string) => sunwashMedia(base, cut, ext)
const portrait = '(max-width: 735px)'
const video = ref<HTMLVideoElement>()
const paused = useState('water-paused', () => false)
const ready = ref(false)
const available = ref(false)
let sync = () => {}
let cleanup = () => {}

function toggle() {
  paused.value = !paused.value
  try { localStorage.setItem('water', paused.value ? 'paused' : 'playing') } catch { /* private browsing */ }
  sync()
}

onMounted(() => {
  const el = video.value
  if (!el || !('IntersectionObserver' in window)) return
  try { paused.value ||= localStorage.getItem('water') === 'paused' } catch { /* private browsing */ }
  const still = matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-reduced-data: reduce)')
  const phone = matchMedia(portrait)
  const net = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean, effectiveType?: string } }).connection
  const formats = ['mp4', 'webm'].filter(ext => el.canPlayType('video/' + ext))
  let visible = false
  let generation = 0
  let loaded = document.readyState === 'complete'
  let judged = false
  function onLoad() { loaded = true; sync() }
  sync = async () => {
    const current = ++generation
    const cut = phone.matches ? 'phone' : 'desktop'
    available.value = !!formats.length && !still.matches && !net?.saveData && !['3g','2g','slow-2g'].includes(net?.effectiveType ?? '')
    if (!available.value || !el.getAttribute('src')?.startsWith(base + 'lagoon/sunwash-' + cut)) {
      ready.value = false
      if (el.hasAttribute('src')) {
        el.removeAttribute('src')
        el.load()
      }
    }
    // On a slow line the video would hold up the next page: if the opening picture took long to arrive,
    // wait for the visitor to press Play.
    if (available.value && loaded && !judged) {
      judged = true
      const poster = performance.getEntriesByName(new URL(media(cut, 'webp'), location.href).href)[0]
      if (poster && poster.duration > 3000) paused.value = true
    }
    if (!available.value || !visible || !loaded || document.hidden || paused.value) {
      el.pause()
      return
    }
    for (const ext of formats) {
      const url = media(cut, ext)
      if (el.getAttribute('src') !== url) el.src = url
      try {
        el.muted = true
        await el.play()
        if (current === generation) ready.value = true
        return
      } catch (err) {
        if (current !== generation) return
        if (err instanceof DOMException && err.name === 'NotAllowedError') {
          paused.value = true
          return
        }
      }
    }
    available.value = ready.value = false
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    sync()
  })
  observer.observe(el)
  const sources = [phone, still, net]
  for (const source of sources) source?.addEventListener('change', sync)
  window.addEventListener('load', onLoad, { once: true })
  document.addEventListener('visibilitychange', sync)
  cleanup = () => {
    generation++
    observer.disconnect()
    for (const source of sources) source?.removeEventListener('change', sync)
    window.removeEventListener('load', onLoad)
    document.removeEventListener('visibilitychange', sync)
    el.pause()
  }
})
onBeforeUnmount(() => cleanup())
</script>

<template>
  <div class="rinse">
    <picture>
      <source :media="portrait" :srcset="media('phone', 'webp')" />
      <img :src="media('desktop', 'webp')" alt="Water rinsing a blue and orange carpet" fetchpriority="high" />
    </picture>
    <video ref="video" :class="{ ready }" aria-hidden="true" muted playsinline loop preload="none" />
    <button v-if="available && (ready || paused)" type="button" @click="toggle">{{ paused ? 'Play' : 'Pause' }}</button>
  </div>
</template>
