<script setup lang="ts">
const base = useRuntimeConfig().app.baseURL
const video = ref<HTMLVideoElement>()
// One setting for the whole visit: pausing on one page keeps the water still on the next.
const paused = useState('water-paused', () => false)
const ready = ref(false)
const visible = ref(false)
const allowed = ref(false)
let format: 'webm' | 'mp4' = 'webm'
const loaded = ref(false)
const playing = computed(() => allowed.value && visible.value && !paused.value)

onMounted(() => {
  try { paused.value ||= localStorage.getItem('water') === 'paused' } catch { /* storage blocked */ }
  const el = video.value
  if (!el || !('IntersectionObserver' in window)) return
  // Prefer native H.264 on Safari, including devices with partial VP9 support.
  if (el.canPlayType('video/mp4; codecs="avc1.42E01F"')) format = 'mp4'
  else if (!el.canPlayType('video/webm; codecs="vp9"')) return
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const transparency = matchMedia('(prefers-reduced-transparency: reduce)')
  const data = matchMedia('(prefers-reduced-data: reduce)')
  const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean, effectiveType?: string } }).connection
  let inView = false
  function sync() {
    allowed.value = !motion.matches && !transparency.matches && !data.matches && !connection?.saveData && !['3g', '2g', 'slow-2g'].includes(connection?.effectiveType ?? '')
    visible.value = settled && inView && !document.hidden
  }
  // The words and buttons come first: the video is fetched only once the page has finished loading.
  const settle = () => ('requestIdleCallback' in window ? requestIdleCallback(sync, { timeout: 2000 }) : setTimeout(sync, 300))
  let settled = document.readyState === 'complete'
  const onLoad = () => { settled = true; settle() }
  if (!settled) window.addEventListener('load', onLoad, { once: true })
  const observer = new IntersectionObserver(([entry]) => {
    inView = !!entry?.isIntersecting
    sync()
  })
  observer.observe(el)
  motion.addEventListener('change', sync)
  transparency.addEventListener('change', sync)
  data.addEventListener('change', sync)
  connection?.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  onBeforeUnmount(() => {
    observer.disconnect()
    window.removeEventListener('load', onLoad)
    motion.removeEventListener('change', sync)
    transparency.removeEventListener('change', sync)
    data.removeEventListener('change', sync)
    connection?.removeEventListener('change', sync)
    document.removeEventListener('visibilitychange', sync)
    el.pause()
  })
})

function toggle() {
  paused.value = !paused.value
  try { localStorage.setItem('water', paused.value ? 'paused' : 'playing') } catch { /* storage blocked */ }
}

watch([playing, allowed], async () => {
  const el = video.value
  if (!el) return
  if (!playing.value) {
    el.pause()
    if (!allowed.value && loaded.value) {
      loaded.value = ready.value = false
      el.removeAttribute('src')
      el.load()
    }
    return
  }
  if (!loaded.value) {
    el.src = base + 'lagoon/light.' + format
    loaded.value = true
  }
  try {
    el.muted = true
    await el.play()
  } catch {
    if (playing.value) paused.value = true
  }
})
</script>

<template>
  <div class="lagoon">
    <div class="lagoon-water">
      <video ref="video" aria-hidden="true" muted playsinline loop preload="none" :poster="base + 'lagoon/light.webp'" @error="ready = false" @playing="ready = true" />
    </div>
    <slot />
    <button v-if="allowed && ready" type="button" class="lagoon-motion" :aria-label="paused ? 'Play water animation' : 'Pause water animation'" @click="toggle">
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="currentColor">
        <path :d="paused ? 'M4 2L16 9 4 16Z' : 'M4 3h3v12H4zM11 3h3v12h-3z'" />
      </svg>
    </button>
  </div>
</template>
