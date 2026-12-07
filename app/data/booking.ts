// Wording for carpet wash bookings, shared by the customer pages and the staff dashboard.
export type BookingStatus = 'received' | 'confirmed' | 'collected' | 'washing' | 'ready' | 'completed' | 'cancelled'
export type Handover = 'pickup' | 'dropoff'

/** The order a booking normally moves through (cancelled sits outside it). */
export const STATUS_FLOW: BookingStatus[] = ['received', 'confirmed', 'collected', 'washing', 'ready', 'completed']

export function statusText(status: BookingStatus, handover: Handover) {
  const pickup = handover === 'pickup'
  return {
    received: { title: 'Booking received', text: 'We will call or message you to confirm the day and time.' },
    confirmed: { title: 'Confirmed', text: pickup ? 'We will come to collect your carpets on the agreed day.' : 'Bring your carpets on the agreed day.' },
    collected: { title: pickup ? 'Collected' : 'Dropped off', text: 'We have your carpets and will measure them to confirm the price.' },
    washing: { title: 'Washing', text: 'Your carpets are being washed and dried.' },
    ready: { title: 'Ready', text: pickup ? 'Clean and dry. We will bring them back to you.' : 'Clean and dry. Ready for you to collect.' },
    completed: { title: 'Done', text: 'Thank you for choosing ELLLATECH.' },
    cancelled: { title: 'Cancelled', text: 'This booking was cancelled. Message us if this is a mistake.' }
  }[status]
}

/** Short labels for the staff dashboard. */
export const STAFF_STATUS: Record<BookingStatus, string> = {
  received: 'New',
  confirmed: 'Confirmed',
  collected: 'Collected',
  washing: 'Washing',
  ready: 'Ready',
  completed: 'Completed',
  cancelled: 'Cancelled'
}

export const SLOT_TEXT: Record<string, string> = { morning: 'Morning (8am to 12pm)', afternoon: 'Afternoon (12pm to 4pm)', evening: 'Evening (4pm to 7pm)' }

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00+03:00`).toLocaleDateString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Africa/Nairobi' })

export const formatWhen = (ms: number) =>
  new Date(ms).toLocaleString('en-KE', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Nairobi' })
