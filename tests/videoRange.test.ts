import { expect, it } from 'vitest'
import { videoRange } from '../server/utils/videoRange'

it('handles the iPhone probe, open reads, suffixes and EOF', () => {
  expect(videoRange('bytes=0-1', 100)).toEqual({ start: 0, end: 1 })
  expect(videoRange('bytes=5-', 100)).toEqual({ start: 5, end: 99 })
  expect(videoRange('bytes=-10', 100)).toEqual({ start: 90, end: 99 })
  expect(videoRange('bytes=90-150', 100)).toEqual({ start: 90, end: 99 })
  expect(videoRange('bytes=-500', 100)).toEqual({ start: 0, end: 99 })
})

it('distinguishes unsatisfiable ranges from unsupported requests', () => {
  for (const h of ['bytes=100-', 'bytes=5-4', 'bytes=-0']) expect(videoRange(h, 100)).toBeNull()
  for (const h of ['bytes=-', 'bytes=0-1,5-6', 'other=5-6']) expect(videoRange(h, 100)).toBeUndefined()
})
