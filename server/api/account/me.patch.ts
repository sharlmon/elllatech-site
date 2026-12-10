// Change your name and phone number.
import { z } from 'zod'
import { defineEventHandler } from 'h3'
import { useDb } from '../../utils/db'
import { readValid } from '../../utils/http'
import { requireCustomer, updateCustomerProfile } from '../../utils/customers'
import { normaliseKenyanPhone } from '../../utils/tokens'

const schema = z.strictObject({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(20).refine(v => v === '' || normaliseKenyanPhone(v) !== null, { message: 'Enter a Kenyan mobile number such as 0712 345 678.' })
})

export default defineEventHandler(async event => {
  const db = useDb()
  const customer = requireCustomer(db, event)
  const input = await readValid(event, schema)
  const phone = input.phone ? normaliseKenyanPhone(input.phone) : null
  updateCustomerProfile(db, customer.id, input.name, phone)
  return { customer: { ...customer, name: input.name, phone } }
})
