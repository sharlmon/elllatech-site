// The signed-in customer and a fetch helper that sends the CSRF token with every change.
// The server checks everything again on every request; this only keeps the screens in step.
export interface CustomerUser { id: number; email: string; name: string; phone: string | null; verified: boolean; hasPassword: boolean; google: boolean }

export function useCustomer() {
  const user = useState<CustomerUser | null>('customer-user', () => null)
  const csrf = useState<string | null>('customer-csrf', () => null)
  const checked = useState('customer-checked', () => false)

  async function load() {
    // On the server, the browser's cookie must be passed along by hand, or everyone looks signed out.
    const request = useRequestFetch()
    try {
      const res = await request<{ customer: CustomerUser | null; csrf: string | null }>('/api/account/me')
      user.value = res.customer
      csrf.value = res.csrf
    } catch {
      user.value = null
      csrf.value = null
    }
    checked.value = true
    return user.value
  }

  function set(res: { customer: CustomerUser; csrf: string }) {
    user.value = res.customer
    csrf.value = res.csrf
    checked.value = true
  }

  /** Fetch for signed-in calls. A 401 clears the session and sends the person to sign in. */
  async function api<T>(url: string, options: { method?: 'GET' | 'POST' | 'PATCH'; body?: Record<string, unknown> } = {}): Promise<T> {
    try {
      return await $fetch<T>(url, {
        method: options.method ?? 'GET',
        body: options.body,
        headers: csrf.value && options.method && options.method !== 'GET' ? { 'x-csrf-token': csrf.value } : undefined
      })
    } catch (err: unknown) {
      if ((err as { statusCode?: number }).statusCode === 401) {
        user.value = null
        csrf.value = null
        await navigateTo({ path: '/account/', query: { next: useRoute().fullPath } })
      }
      throw err
    }
  }

  async function logout() {
    await api('/api/account/logout', { method: 'POST' }).catch(() => undefined)
    user.value = null
    csrf.value = null
    await navigateTo('/')
  }

  return { user, csrf, checked, load, set, api, logout }
}

/** The error text the server sent (ours, safe to show), or a plain fallback. */
export function apiMessage(err: unknown, fallback = 'Something went wrong. Please try again.') {
  return (err as { data?: { data?: { message?: string } } }).data?.data?.message ?? fallback
}
