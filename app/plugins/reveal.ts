// v-reveal: elements below the fold fade and rise into place as they scroll into view.
// Anything already on screen when the page loads is left alone (no flash), and people who ask
// for reduced motion get no animation at all. The directive is registered on the server too, where
// it does nothing, so pages render fully without scripts.
export default defineNuxtPlugin(nuxtApp => {
  let observer: IntersectionObserver | null = null
  if (import.meta.client) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduce && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            ;(entry.target as HTMLElement).classList.add('reveal-in')
            observer?.unobserve(entry.target)
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      )
    }
  }

  nuxtApp.vueApp.directive('reveal', {
    mounted(el: HTMLElement, binding: { value?: number }) {
      if (!observer) return
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return
      el.classList.add('reveal-init')
      if (binding.value) el.style.transitionDelay = `${binding.value}ms`
      observer.observe(el)
    },
    getSSRProps: () => ({})
  })
})
