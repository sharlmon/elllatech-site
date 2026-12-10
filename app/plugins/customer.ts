// Finds out who is signed in before the first page is drawn, on the server and in the browser, so the
// header and the pages agree on both sides. Only when the booking server is on.
export default defineNuxtPlugin(async () => {
  if (!useRuntimeConfig().public.bookingApi) return
  const customer = useCustomer()
  if (!customer.checked.value) await customer.load()
})
