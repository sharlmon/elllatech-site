// Bump when swapping the six public assets. See docs/SUNWASH_MEDIA.md.
const revision = '2'

export function sunwashMedia(base: string, cut: 'phone' | 'desktop', format: string) {
  return `${base}lagoon/sunwash-${cut}.${format}?v=${revision}`
}
