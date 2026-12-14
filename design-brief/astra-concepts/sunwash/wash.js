const player = document.querySelector('.rinse video')
const control = document.querySelector('.rinse button')
const portrait = matchMedia('(max-width:735px)')
const still = matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-reduced-data: reduce)')
let visible = false
let paused = false
let generation = 0
async function syncVideo() {
  const token = ++generation
  const network = navigator.connection
  if (still.matches || network?.saveData || ['slow-2g','2g','3g'].includes(network?.effectiveType)) {
    player.pause()
    player.classList.remove('active')
    control.hidden = true
    if (player.hasAttribute('src')) {
      player.removeAttribute('src')
      player.load()
    }
    return
  }
  if (!visible || document.hidden || paused) {
    player.pause()
    return
  }
  const prefix = '../../../public/lagoon/sunwash-' + (portrait.matches ? 'phone' : 'desktop')
  for (const format of ['mp4', 'webm']) {
    if (!player.canPlayType('video/' + format)) continue
    const file = prefix + '.' + format
    if (player.getAttribute('src') !== file) {
      player.classList.remove('active')
      player.src = file
    }
    try {
      player.muted = true
      await player.play()
      if (token !== generation) return
      player.classList.add('active')
      control.hidden = false
      control.textContent = 'Pause'
      return
    } catch (err) {
      if (token !== generation) return
      if (err.name === 'NotAllowedError') {
        paused = true
        control.hidden = false
        control.textContent = 'Play'
        return
      }
    }
  }
  control.hidden = true
}
control.onclick = () => {
  paused = !paused
  control.textContent = paused ? 'Play' : 'Pause'
  syncVideo()
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    syncVideo()
  }).observe(player)
  for (const source of [portrait, still, navigator.connection]) source?.addEventListener('change', syncVideo)
  document.addEventListener('visibilitychange', syncVideo)
}
