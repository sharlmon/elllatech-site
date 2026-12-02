// Public contact details, read from build-time settings. Anything not set is simply left out of
// the pages, so the site never shows a placeholder to visitors.
const digits = (value: string) => value.replace(/[^\d]/g, '')

export function useContact() {
  const cfg = useRuntimeConfig().public
  const whatsappDigits = digits(String(cfg.whatsappNumber || ''))
  const phoneRaw = String(cfg.phone || cfg.whatsappNumber || '')
  const phoneDigits = digits(phoneRaw)
  const email = String(cfg.email || '')
  const address = String(cfg.address || '')

  const whatsapp = (message = 'Hello ELLLATECH,') =>
    whatsappDigits ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}` : ''

  return {
    hasWhatsapp: !!whatsappDigits,
    hasPhone: !!phoneDigits,
    hasEmail: !!email,
    hasAddress: !!address,
    hasAny: !!(whatsappDigits || phoneDigits || email || address),
    whatsapp,
    phoneHref: phoneDigits ? `tel:+${phoneDigits}` : '',
    phoneLabel: phoneRaw,
    email,
    emailHref: email ? `mailto:${email}` : '',
    address
  }
}
