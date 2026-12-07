// Random values from the operating system's secure generator, and Kenyan phone numbers.
import { createHash, randomBytes, randomInt } from 'node:crypto'

export const randomToken = (bytes = 24) => randomBytes(bytes).toString('base64url')

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')

// No 0/O or 1/I/L: the reference is read out over the phone.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

/** A short booking reference such as CW-7K3Q9M (31^6, about 887 million possibilities). */
export function bookingReference(prefix = 'CW') {
  let code = ''
  for (let i = 0; i < 6; i++) code += ALPHABET[randomInt(ALPHABET.length)]
  return `${prefix}-${code}`
}

/** Kenyan mobile numbers are stored as +2547XXXXXXXX or +2541XXXXXXXX. */
export function normaliseKenyanPhone(input: string): string | null {
  const compact = input.replace(/[\s\-().]/g, '')
  const m = compact.match(/^(?:\+?254|0)?([71]\d{8})$/)
  return m ? `+254${m[1]}` : null
}
