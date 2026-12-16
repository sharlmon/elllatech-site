<script setup lang="ts">
// "Continue with Google". Google's own button, rendered by their script; the ID token it gives back
// is sent to our server, which checks it. Hidden until a client id is set.
const emit = defineEmits<{ credential: [string]; failed: [] }>()
const clientId = String(useRuntimeConfig().public.googleClientId || '')
const holder = ref<HTMLElement | null>(null)

interface Gsi { accounts: { id: { initialize: (o: object) => void; renderButton: (el: HTMLElement, o: object) => void } } }

function draw() {
  const g = (window as unknown as { google?: Gsi }).google
  if (!g || !holder.value) return false
  g.accounts.id.initialize({ client_id: clientId, callback: (r: { credential?: string }) => (r.credential ? emit('credential', r.credential) : emit('failed')), ux_mode: 'popup' })
  g.accounts.id.renderButton(holder.value, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', width: Math.min(holder.value.clientWidth || 320, 400) })
  return true
}

onMounted(() => {
  if (!clientId || draw()) return
  const s = document.createElement('script')
  s.src = 'https://accounts.google.com/gsi/client'
  s.async = true
  s.onload = () => draw()
  s.onerror = () => emit('failed')
  document.head.appendChild(s)
})
</script>

<template>
  <!-- Fixed to the height of one button: while loading, Google briefly stacks a placeholder above the real one. -->
  <div v-if="clientId" ref="holder" class="flex h-[40px] justify-center overflow-hidden" />
</template>
