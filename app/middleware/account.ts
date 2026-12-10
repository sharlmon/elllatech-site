// Pages that need an account (booking a carpet wash or a repair). Only when the booking server is
// on; on GitHub Pages these pages send details by WhatsApp instead and need no account.
export default defineNuxtRouteMiddleware(async to => {
  if (!useRuntimeConfig().public.bookingApi) return
  const customer = useCustomer()
  if (!customer.checked.value) await customer.load()
  if (!customer.user.value) return navigateTo({ path: '/account/', query: { next: to.fullPath, why: 'book' } })
})
