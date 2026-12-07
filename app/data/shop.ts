// Words for the accessories shop, shared by the shop, the tracking page and the staff screens.
export type OrderStatus = 'awaiting_payment' | 'placed' | 'paid' | 'ready' | 'collected' | 'cancelled'

export const CATEGORY_TEXT: Record<string, { label: string; sw: string }> = {
  chargers: { label: 'Chargers', sw: 'Chaja' },
  cables: { label: 'Cables', sw: 'Nyaya' },
  audio: { label: 'Earphones and speakers', sw: 'Earphones na spika' },
  cases: { label: 'Covers and screen guards', sw: 'Kava na kioo cha kulinda' },
  power: { label: 'Power banks', sw: 'Power bank' },
  storage: { label: 'Memory cards and flash disks', sw: 'Memory card na flash' },
  other: { label: 'Other accessories', sw: 'Vifaa vingine' }
}

export function orderStatusText(status: OrderStatus, method: 'mpesa' | 'shop') {
  switch (status) {
    case 'awaiting_payment': return { title: 'Waiting for your M-Pesa payment', text: 'Enter your M-Pesa PIN on the prompt on your phone. We hold your items while you pay.' }
    case 'placed': return { title: 'Your order is placed', text: 'We have put your items aside. Pay with cash or M-Pesa when you collect.' }
    case 'paid': return { title: 'Paid, we are getting it ready', text: method === 'mpesa' ? 'Thank you, your M-Pesa payment came through. We will tell you when it is ready to collect.' : 'Thank you. We will tell you when it is ready to collect.' }
    case 'ready': return { title: 'Ready to collect', text: 'Come to the shop with your order number.' }
    case 'collected': return { title: 'Collected', text: 'Thank you for shopping with us.' }
    case 'cancelled': return { title: 'This order is cancelled', text: 'The items went back on sale. Message us if you still want them.' }
  }
}

export const STAFF_ORDER_STATUS: Record<OrderStatus, string> = {
  awaiting_payment: 'Waiting for M-Pesa', placed: 'Pay at shop', paid: 'Paid', ready: 'Ready', collected: 'Collected', cancelled: 'Cancelled'
}
