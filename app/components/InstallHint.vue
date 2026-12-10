<script setup lang="ts">
// "Add to your home screen": a one-tap install on Android and Chrome, and the two steps on iPhone.
// Hidden once installed, and after the person dismisses it (remembered on this phone only).
const KEY = 'elllatech-install-dismissed'
const show = ref(false)
const ios = ref(false)
let deferred: { prompt: () => Promise<void> } | null = null
const canPrompt = ref(false)

onMounted(() => {
  const installed = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone
  if (installed || localStorage.getItem(KEY)) return
  ios.value = /iphone|ipad|ipod/i.test(navigator.userAgent)
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault()
    deferred = e as unknown as { prompt: () => Promise<void> }
    canPrompt.value = true
    show.value = true
  })
  if (ios.value) show.value = true
})

function dismiss() {
  show.value = false
  try { localStorage.setItem(KEY, '1') } catch { /* private mode: it just shows again next time */ }
}
async function install() {
  await deferred?.prompt()
  dismiss()
}
</script>

<template>
  <div v-if="show" class="mt-6 rounded-2xl border border-line bg-white p-4 shadow-sm md:hidden">
    <div class="flex items-start justify-between gap-3">
      <div>
        <p class="font-semibold text-night">Keep ELLLATECH on your phone</p>
        <p v-if="ios" class="mt-1 text-sm text-ink-soft">Tap the Share button in Safari, then <strong>Add to Home Screen</strong>.</p>
        <p v-else class="mt-1 text-sm text-ink-soft">One tap to open it like any other app.</p>
      </div>
      <button type="button" class="-mr-1 -mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-soft active:bg-mist" aria-label="Dismiss" @click="dismiss"><Icon name="close" :size="18" /></button>
    </div>
    <button v-if="canPrompt" type="button" class="btn btn-primary mt-3 w-full" @click="install">Add to home screen</button>
  </div>
</template>
