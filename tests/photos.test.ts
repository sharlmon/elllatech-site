import { existsSync } from 'node:fs'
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
