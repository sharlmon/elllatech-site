// Carpet wash estimate: area (square feet) x rate, at least the minimum charge, plus the pickup fee.
// Integer arithmetic only: sizes in tenths of a foot, area in hundredths of a square foot, money in
// cents. The booking form imports this too, but only to preview: the server always recalculates.

export interface CarpetRates {
  /** Cents per square foot. null until the owners set a price; then no estimate is given. */
  rateCentsPerSqft: number | null
  minChargeCents: number
  pickupFeeCents: number
}

export interface CarpetSize {
  lengthDft: number
  widthDft: number
}

export type Handover = 'pickup' | 'dropoff'

/** Area in hundredths of a square foot: 5.0 ft x 8.0 ft = 50 x 80 = 4000, which is 40.00 sq ft. */
export const areaCsqft = (item: CarpetSize) => item.lengthDft * item.widthDft

export function estimateCents(items: CarpetSize[], rates: CarpetRates, handover: Handover): number | null {
  const rate = rates.rateCentsPerSqft
  if (rate === null || items.length === 0) return null
  const washing = items.reduce((sum, item) => sum + Math.ceil((areaCsqft(item) * rate) / 100), 0)
  return Math.max(washing, rates.minChargeCents) + (handover === 'pickup' ? rates.pickupFeeCents : 0)
}

export const totalSqft = (items: CarpetSize[]) => items.reduce((sum, item) => sum + areaCsqft(item), 0) / 100

export const formatKes = (cents: number) =>
  `KES ${(cents / 100).toLocaleString('en-KE', { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 })}`
