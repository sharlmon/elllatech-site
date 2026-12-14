import { videoRange } from '../utils/videoRange'

// Nitro serves public files before route middleware. Slice the existing buffer
// so static cache validators, the base URL and security headers still apply.
export default defineNitroPlugin((app) => {
  app.hooks.hook('beforeResponse', (event, response) => {
    if (!['GET', 'HEAD'].includes(event.method) || getResponseStatus(event) !== 200) return
    if (!/\/lagoon\/(light|sunwash-phone|sunwash-desktop)\.(mp4|webm)$/.test(event.path.split('?')[0]!)) return
    const body = response.body
    if (!(body instanceof Uint8Array) || getResponseHeader(event, 'content-encoding')) return
    setResponseHeader(event, 'accept-ranges', 'bytes')
    const header = getRequestHeader(event, 'range')
    if (!header || event.method !== 'GET') return
    const validator = getRequestHeader(event, 'if-range')
    if (validator && validator !== getResponseHeader(event, 'etag') && validator !== getResponseHeader(event, 'last-modified')) return
    const size = body.byteLength
    const range = videoRange(header, size)
    if (range === undefined) return
    if (!range) {
      setResponseStatus(event, 416)
      setResponseHeader(event, 'content-range', `bytes */${size}`)
      setResponseHeader(event, 'content-length', '0')
      response.body = ''
      return
    }
    const { start, end } = range
    setResponseStatus(event, 206)
    setResponseHeader(event, 'content-range', `bytes ${start}-${end}/${size}`)
    setResponseHeader(event, 'content-length', String(end - start + 1))
    response.body = body.subarray(start, end + 1)
  })
})
