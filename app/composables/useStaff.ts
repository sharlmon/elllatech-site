// The signed-in staff member and a fetch helper that sends the CSRF token with every change.
// The server checks everything again on every request; this only keeps the screens in step.
export interface StaffUser { username: string; role: 'admin' | 'staff'; csrf: string }

export function useStaff() {
  const user = useState<StaffUser | null>('staff-user', () => null)
  const checked = useState('staff-checked', () => false)

  async function load() {
    try {
      user.value = await $fetch<StaffUser>('/api/staff/me')
    } catch {
      user.value = null
    }
    checked.value = true
    return user.value
  }

  async function api<T>(url: string, options: { method?: 'GET' | 'POST' | 'PUT' | 'PATCH'; body?: Record<string, unknown> } = {}): Promise<T> {
    try {
      return await $fetch<T>(url, {
        method: options.method ?? 'GET',
        body: options.body,
        headers: user.value && options.method && options.method !== 'GET' ? { 'x-csrf-token': user.value.csrf } : undefined
      })
    } catch (err: unknown) {
      if ((err as { statusCode?: number }).statusCode === 401) {
        user.value = null
        await navigateTo('/staff/login/')
      }
      throw err
    }
  }

  async function logout() {
    await api('/api/staff/logout', { method: 'POST' }).catch(() => undefined)
    user.value = null
    await navigateTo('/staff/login/')
  }

  return { user, checked, load, api, logout }
}

/** Use at the top of every staff page except sign-in. */
export async function requireStaffPage() {
  const { user, load } = useStaff()
  if (!user.value) await load()
  if (!user.value) await navigateTo('/staff/login/')
  return user
}

export const errorMessage = (err: unknown, fallback = 'Something went wrong. Please try again.') =>
  (err as { data?: { data?: { message?: string } } }).data?.data?.message ?? fallback
