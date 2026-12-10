// Who is signed in. Always 200, so the app can ask on every page without an error in the console.
import { defineEventHandler, setHeader } from 'h3'
import { useDb } from '../../utils/db'
import { currentCustomer } from '../../utils/customers'

export default defineEventHandler(event => {
  setHeader(event, 'cache-control', 'no-store')
  const found = currentCustomer(useDb(), event)
  if (!found) return { customer: null, csrf: null }
  const { csrf, ...customer } = found
  return { customer, csrf }
})
