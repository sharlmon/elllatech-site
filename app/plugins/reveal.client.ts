// Quiet fade-and-rise as sections scroll into view. Pages are fully visible without JavaScript: the
// hidden starting state is only switched on here, after the page has loaded. Anything already on
// screen is shown at once, and people who ask for reduced motion get no movement at all.
export default defineNuxtPlugin(nuxtApp => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

  const io = new IntersectionObserver(
    entries => {
      for (const e of entries) {
        // Scrolled past in a jump (to an anchor, or back from another page): show it, never leave it hidden.
        if (!e.isIntersecting && e.boundingClientRect.top > 0) continue
        e.target.classList.add('reveal--in')
        io.unobserve(e.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  )

  function scan() {
    document.documentElement.classList.add('reveal-on')
    const targets = document.querySelectorAll<HTMLElement>('main .section .wrap > *, main .section .snap-row > *, main .section [data-reveal-item] > *')
    targets.forEach((el, i) => {
      if (el.dataset.revealed) return
      el.dataset.revealed = '1'
      const r = el.getBoundingClientRect()
      if (r.top < window.innerHeight && r.bottom > 0) return // already on screen: leave it alone
      el.classList.add('reveal')
      // Neighbours in a row arrive one after another.
      el.style.setProperty('--reveal-delay', `${(Array.from(el.parentElement?.children ?? []).indexOf(el) % 4) * 70}ms`)
      io.observe(el)
    })
  }

  nuxtApp.hook('page:finish', () => requestAnimationFrame(scan))
})
