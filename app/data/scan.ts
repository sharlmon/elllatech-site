// QR codes around the estate. Each poster carries its own code (?src=...), so the WhatsApp message a
// visitor sends says where they found us, and the owners can see which posters work.
// Add a spot here, then run `pnpm qr` to make its QR code and poster.

export interface ScanSpot {
  code: string
  /** Where the poster hangs, as written into the visitor's WhatsApp message. */
  label: string
}

export const SCAN_SPOTS: ScanSpot[] = [
  { code: 'gate', label: 'the estate gate' },
  { code: 'shop', label: 'the shop' },
  { code: 'noticeboard', label: 'the notice board' },
  { code: 'flyer', label: 'a flyer' }
]

/** Only short, plain codes are accepted from the address bar. */
export const isScanCode = (value: unknown): value is string => typeof value === 'string' && /^[a-z0-9-]{1,24}$/.test(value)

export const scanLabel = (code: string) => SCAN_SPOTS.find(s => s.code === code)?.label ?? code

/** The QR landing page's choices. Links point at pages on this site until the subdomains exist. */
export const HUB_CHOICES = [
  { key: 'pay', icon: 'fintech', title: 'M-Pesa and banking', sw: 'M-Pesa na wakala wa benki', text: 'Agent services at our counter.', to: '/services/fintech/' },
  { key: 'shop', icon: 'bag', title: 'Phone and computer accessories', sw: 'Vifaa vya simu na kompyuta', text: 'Phone covers and other accessories.', to: '/services/ict/accessories/' },
  { key: 'repair', icon: 'wrench', title: 'Phone repairs', sw: 'Ukarabati wa simu', text: 'Book a repair online and follow it step by step.', to: '/book/repair/' },
  { key: 'wash', icon: 'carpet', title: 'Carpet wash and laundry', sw: 'Kuosha mazulia na kufua nguo', text: 'Book a carpet wash online, or ask about laundry.', to: '/book/carpet/' }
] as const
