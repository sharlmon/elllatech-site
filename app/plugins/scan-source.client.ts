// Remembers which QR code brought the visitor here (?src=gate), for this visit only. It is set after
// the page has loaded, so the prerendered HTML and the first render always match.
import { isScanCode } from '~/data/scan'

const KEY = 'elllatech-src'

export default defineNuxtPlugin(nuxtApp => {
  const source = useState<string>('scan-source', () => '')
  nuxtApp.hook('app:mounted', () => {
    const fromUrl = new URLSearchParams(window.location.search).get('src')
    try {
      if (isScanCode(fromUrl)) sessionStorage.setItem(KEY, fromUrl)
      const saved = sessionStorage.getItem(KEY)
      if (isScanCode(saved)) source.value = saved
    } catch {
      // Storage can be switched off (private browsing): fall back to the address bar alone.
      if (isScanCode(fromUrl)) source.value = fromUrl
    }
  })
})
