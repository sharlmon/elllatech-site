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
  async function api<T>(url: string, options: { method?: 'GET' | 'POST' | 'PATCH'; body?: Record<string, unknown>; submissionKey?: string } = {}): Promise<T> {
    try {
      return await $fetch<T>(url, {
        method: options.method ?? 'GET',
        body: options.body,
        headers: csrf.value && options.method && options.method !== 'GET' ? {
          'x-csrf-token': csrf.value,
          ...(options.submissionKey ? { 'idempotency-key': options.submissionKey } : {})
        } : undefined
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

  // Retain the key across retries of this form only. Never persist contact details or keys.
  let pending: { payload: string; key: string } | undefined
  async function submit<T>(url: string, body: Record<string, unknown>): Promise<T> {
    const payload = JSON.stringify([user.value?.id, url, body])
    if (pending?.payload !== payload) {
      const key = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('')
      pending = { payload, key }
    }
    const attempt = pending
    const result = await api<T>(url, { method: 'POST', body, submissionKey: attempt.key })
    if (pending === attempt) pending = undefined
    return result
  }

  async function logout() {
    await api('/api/account/logout', { method: 'POST' }).catch(() => undefined)
    user.value = null
    csrf.value = null
    await navigateTo('/')
  }

  return { user, csrf, checked, load, set, api, submit, logout }
}

/** The error text the server sent (ours, safe to show), or a plain fallback. */
export function apiMessage(err: unknown, fallback = 'Something went wrong. Please try again.') {
  return (err as { data?: { data?: { message?: string } } }).data?.data?.message ?? fallback
}

/**
 * What to tell someone whose request did not go through. A network failure (no status from the server)
 * is "uncertain": the request may have arrived, and sending again is safe because the same key is reused
 * and the server answers a repeat with the first booking instead of making a second one.
 */
export function sendFailure(err: unknown) {
  const e = (err ?? {}) as { statusCode?: number; data?: { data?: { message?: string; fields?: Record<string, string> } } }
  const offline = import.meta.client && !navigator.onLine
  const uncertain = !e.statusCode && !offline
  const message = offline
    ? 'You are offline. Your answers are kept on this screen. Send again when you have signal.'
    : uncertain
      ? 'We could not confirm that your request arrived. It may have gone through. Tap Send again: it is safe, and you will not be booked twice.'
      : e.data?.data?.message ?? 'Something went wrong. Please try again, or message us on WhatsApp.'
  return { message, fields: e.data?.data?.fields ?? {}, uncertain, offline }
}
