// Makes one QR code per poster spot (app/data/scan.ts) in public/qr/, pointing at the QR landing page.
//   pnpm qr                                  uses SITE_URL, or the github.io test address
//   SITE_URL=https://example.co.ke pnpm qr   once the real domain is live (then reprint)
// The codes use high error correction, so they still scan when a poster is scuffed or partly covered.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import QRCode from 'qrcode'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const base = (process.env.SITE_URL || 'https://sharlmon.github.io/elllatech-site').replace(/\/$/, '')
const spots = [...readFileSync(join(root, 'app/data/scan.ts'), 'utf8').matchAll(/\{ code: '([a-z0-9-]+)'/g)].map(m => m[1])
if (!spots.length) throw new Error('No spots found in app/data/scan.ts')

const out = join(root, 'public/qr')
mkdirSync(out, { recursive: true })
for (const code of spots) {
  const url = `${base}/karibu/?src=${code}`
  const svg = await QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'H', margin: 2, color: { dark: '#0b2545', light: '#ffffff' } })
  writeFileSync(join(out, `${code}.svg`), svg)
  console.log(`${code}.svg  ->  ${url}`)
}
writeFileSync(join(out, 'base.json'), JSON.stringify({ base, spots }, null, 2) + '\n')
