const menu = document.querySelector('.menu')
const links = document.querySelector('#links')
function expand(open) {
  menu.setAttribute('aria-expanded', String(open))
  links.hidden = !open
}
menu.addEventListener('click', () => expand(links.hidden))
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) expand(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !links.hidden) {
    expand(false)
    menu.focus()
  }
})
function show() {
  const id = location.hash.slice(1)
  const screens = [...document.querySelectorAll('main > [id], #credits')]
  const active = screens.find(s => s.id === id) || screens[0]
  screens.forEach(s => { s.hidden = s !== active })
  if (id === 'services') {
    document.querySelector('#services').scrollIntoView()
  } else window.scrollTo(0, 0)
  const target = id === 'services' ? document.querySelector('#services') : active
  target.tabIndex = -1
  target.focus({preventScroll:true})
}
window.addEventListener('hashchange', show)
document.querySelector('form').addEventListener('submit', event => {
  event.preventDefault()
  document.querySelector('#chosen').textContent = new FormData(event.target).get('method').toLowerCase()
  location.hash = 'next'
})
if (location.hash) show()
document.addEventListener('focusin', event => {
  if (!links.contains(event.target) && event.target !== menu) expand(false)
})
