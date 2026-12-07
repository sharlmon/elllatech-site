// Wording for device repairs, shared by the customer pages and the staff dashboard.
export type RepairStatus = 'received' | 'checked_in' | 'diagnosing' | 'quoted' | 'repairing' | 'ready' | 'collected' | 'cancelled'
export type QuoteResponse = 'approved' | 'declined' | null

/** The order a repair normally moves through (cancelled sits outside it). */
export const REPAIR_FLOW: RepairStatus[] = ['received', 'checked_in', 'diagnosing', 'quoted', 'repairing', 'ready', 'collected']

export const DEVICE_TEXT: Record<string, string> = { phone: 'Phone', tablet: 'Tablet', laptop: 'Laptop', other: 'Other device' }

export const PROBLEM_TEXT: Record<string, string> = {
  screen: 'Cracked or faulty screen',
  battery: 'Battery drains or swells',
  charging: 'Will not charge',
  water: 'Water damage',
  software: 'Slow, stuck or will not start',
  sound: 'Speaker, microphone or earpiece',
  camera: 'Camera',
  other: 'Something else'
}

/** What the customer reads for each step. A declined quote means the device comes back unrepaired. */
export function repairStatusText(status: RepairStatus, response: QuoteResponse = null) {
  const declined = response === 'declined'
  return {
    received: { title: 'Booking received', text: 'Bring your device to the shop on the day you chose. We will message you if anything changes.' },
    checked_in: { title: 'Device received', text: 'We have your device and will check it soon.' },
    diagnosing: { title: 'Checking', text: 'We are finding out what is wrong and what it will cost.' },
    quoted: {
      title: response === 'approved' ? 'Quote approved' : declined ? 'Quote declined' : 'Quote ready',
      text: response === 'approved' ? 'Thank you. We will start the repair.' : declined ? 'We will not repair it. Your device will be ready to collect.' : 'Please read the quote below and tell us whether to go ahead.'
    },
    repairing: { title: 'Repairing', text: 'We are fixing your device.' },
    ready: { title: 'Ready to collect', text: declined ? 'Your device is ready to collect, not repaired, as you asked.' : 'Your device is fixed. Bring your booking number when you collect it.' },
    collected: { title: 'Collected', text: 'Thank you for choosing ELLLATECH.' },
    cancelled: { title: 'Cancelled', text: 'This repair was cancelled. Message us if this is a mistake.' }
  }[status]
}

/** Short labels for the staff dashboard. */
export const STAFF_REPAIR_STATUS: Record<RepairStatus, string> = {
  received: 'Booked',
  checked_in: 'Checked in',
  diagnosing: 'Checking',
  quoted: 'Quoted',
  repairing: 'Repairing',
  ready: 'Ready',
  collected: 'Collected',
  cancelled: 'Cancelled'
}
