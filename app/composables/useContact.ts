// Public contact details, read from build-time settings. Anything not set is simply left out of
// the pages, so the site never shows a placeholder to visitors.
import { scanLabel } from '~/data/scan'

const digits = (value: string) => value.replace(/[^\d]/g, '')

export function useContact() {
  const cfg = useRuntimeConfig().public
  const whatsappDigits = digits(String(cfg.whatsappNumber || ''))
  const phoneRaw = String(cfg.phone || cfg.whatsappNumber || '')
  const phoneDigits = digits(phoneRaw)
  const email = String(cfg.email || '')
  const address = String(cfg.address || '')
  const hours = String(cfg.hours || '')
  const estate = String(cfg.estate || '')
  // Set by plugins/scan-source.client.ts when the visitor came from one of our QR posters.
  const source = useState<string>('scan-source', () => '')

  const whatsapp = (message = 'Hello ELLLATECH,') => {
    if (!whatsappDigits) return ''
    const text = source.value ? `${message}\n\n(I found you through the QR code at ${scanLabel(source.value)}.)` : message
    return `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(text)}`
  }

  return {
    hasWhatsapp: !!whatsappDigits,
    hasPhone: !!phoneDigits,
    hasEmail: !!email,
    hasAddress: !!address,
    hours,
    estate,
    hasAny: !!(whatsappDigits || phoneDigits || email || address),
    whatsapp,
    phoneHref: phoneDigits ? `tel:+${phoneDigits}` : '',
    phoneLabel: phoneRaw,
    email,
    emailHref: email ? `mailto:${email}` : '',
    address
  }
}
