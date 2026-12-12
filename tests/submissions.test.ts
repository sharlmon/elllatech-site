import { expect, it } from 'vitest'
import { openDb } from '../server/utils/db'
import { submitJob } from '../server/utils/submissions'
import { createBooking, nairobiToday, reissueTrackingToken } from '../server/utils/bookings'
import { createRepair } from '../server/utils/repairs'
import { createProduct, createOrder } from '../server/utils/shop'

function setup() {
  const db = openDb(':memory:')
  for (const name of ['one', 'two']) {
    db.prepare('INSERT INTO customers (email, name, password_hash, created_at) VALUES (?, ?, ?, 0)')
      .run(name + '@example.invalid', name, 'fake')
  }
  return db
}

const key = 'ab'.repeat(32)
const visit = { name: 'Test Customer', phone: '0700000000', preferredDate: nairobiToday(), preferredSlot: 'morning' as const }
const carpet = { ...visit, handover: 'pickup' as const, location: 'Sample lane', items: [{ length: 50, width: 80 }] }

it('replays the original link only for the same owner, action and payload, and respects revocation', () => {
  const db = setup()
  const send = (id: number) => submitJob(db, id, 'bookings', carpet, key, token => createBooking(db, carpet, token))
  const first = send(1)
  expect(send(1)).toEqual({ ...first, replay: true })
  expect(send(2).token).not.toBe(first.token)
  expect(db.prepare('SELECT customer_id FROM bookings ORDER BY id').all()).toEqual([{ customer_id: 1 }, { customer_id: 2 }])
  expect(() => submitJob(db, 1, 'bookings', {}, key, () => first)).toThrow()
  reissueTrackingToken(db, first.id)
  expect(() => send(1)).toThrow()
  const repair = { ...visit, deviceType: 'phone' as const, brand: 'Demo', problem: 'screen' as const }
  const request = () => submitJob(db, 1, 'repairs', repair, key, token => createRepair(db, repair, token))
  expect(request().token).toBe(request().token)
  expect(db.prepare('SELECT customer_id FROM repairs').all()).toEqual([{ customer_id: 1 }])
})

it('leaves no job or event when account attachment fails, including for an older client', () => {
  const db = setup()
  expect(() => submitJob(db, 99, 'bookings', carpet, undefined, token => createBooking(db, carpet, token))).toThrow()
  expect(db.prepare('SELECT * FROM bookings').all()).toEqual([])
  expect(db.prepare('SELECT * FROM booking_events').all()).toEqual([])
})

it('rolls back failed ownership with stock and reserves the last item just once on retry', () => {
  const db = setup()
  db.exec("INSERT INTO staff (username,password_hash,role,created_at) VALUES ('demo','fake','staff',0)")
  const productId = createProduct(db, { name: 'Test cable', category: 'cables', priceCents: 10000, stock: 1 }, 1).id
  const input = { name: visit.name, phone: visit.phone, paymentMethod: 'shop' as const, items: [{ productId, quantity: 1 }] }
  const send = (id: number) => submitJob(db, id, 'orders', input, key, token => {
    const order = createOrder(db, input, Date.now(), token)
    if ('error' in order) throw new Error('Missing stock')
    return order
  })
  expect(() => send(99)).toThrow()
  const first = send(1)
  expect(send(1)).toMatchObject({ token: first.token, replay: true })
  expect(db.prepare("SELECT change FROM stock_movements WHERE reason='order'").all()).toEqual([{ change: -1 }])
  expect(db.prepare('SELECT customer_id FROM orders').all()).toEqual([{ customer_id: 1 }])
})
