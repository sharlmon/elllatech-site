// Safari probes with bytes=0-1, then asks for a larger slice. Ignore malformed
// or multipart requests and let the normal full response pass through.
export function videoRange(header: string, size: number) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim())
  if (!match || (!match[1] && !match[2])) return
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1
  if (start > end) return null
  return { start, end }
}
