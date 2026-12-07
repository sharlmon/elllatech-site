// The shopping list for this visit: product ids and quantities only. Prices always come from the
// server. Kept in sessionStorage so a page reload does not empty it; nothing private is stored.
export interface CartLine { productId: number; quantity: number }

const KEY = 'elt-cart'

export function useCart() {
  const lines = useState<CartLine[]>('cart', () => [])
  const loaded = useState('cart-loaded', () => false)

  if (import.meta.client && !loaded.value) {
    loaded.value = true
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as unknown
      if (Array.isArray(saved)) {
        lines.value = saved
          .filter((l): l is CartLine => Number.isSafeInteger(l?.productId) && Number.isSafeInteger(l?.quantity) && l.quantity > 0)
          .slice(0, 20)
      }
    } catch {
      lines.value = []
    }
    // Detached, so saving keeps working after the page that first loaded the cart is left.
    effectScope(true).run(() => watch(lines, v => sessionStorage.setItem(KEY, JSON.stringify(v)), { deep: true }))
  }

  const quantity = (productId: number) => lines.value.find(l => l.productId === productId)?.quantity ?? 0
  function set(productId: number, q: number) {
    const n = Math.max(0, Math.min(20, Math.floor(q)))
    const others = lines.value.filter(l => l.productId !== productId)
    lines.value = n ? [...others, { productId, quantity: n }].sort((a, b) => a.productId - b.productId) : others
  }
  const clear = () => { lines.value = [] }

  return { lines, quantity, set, clear }
}
