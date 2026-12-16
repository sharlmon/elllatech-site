import { existsSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PHOTOS } from '../app/data/photos'

describe('photos', () => {
  it('has every size and format the page asks for', () => {
    const missing = Object.keys(PHOTOS).flatMap(name =>
      ['.webp', '-800.webp', '.avif', '-800.avif', '.jpg'].map(end => `public/photos/${name}${end}`).filter(file => !existsSync(file))
    )
    expect(missing).toEqual([])
  })
})

it('ships both water encodings smaller than the original VP9 loop', () => {
  for (const extension of ['webm', 'mp4']) {
    const bytes = statSync(`public/lagoon/light.${extension}`).size
    expect(bytes).toBeGreaterThan(0)
    expect(bytes).toBeLessThan(491328)
  }
})

describe('home slideshow photos', () => {
  it('has every size and format of every slide, and each stays small', async () => {
    const { HERO_SLIDES } = await import('../app/data/heroSlides')
    const { statSync } = await import('node:fs')
    const missing = HERO_SLIDES.flatMap(s => ['-800.avif', '-800.webp', '-1280.avif', '-1280.webp'].map(end => `public/hero/${s.name}${end}`)).filter(f => !existsSync(f))
    expect(missing).toEqual([])
    for (const s of HERO_SLIDES) expect(statSync(`public/hero/${s.name}-800.avif`).size).toBeLessThan(90_000)
  })
})
