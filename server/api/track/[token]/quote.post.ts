// Public, with the private link: the customer approves or declines a repair quote. The link itself
// is the proof of who they are (there is no cookie, so no cross-site request can use it).
import { z } from 'zod'
import { createError, defineEventHandler, getRouterParam, setHeader } from 'h3'
import { useDb } from '../../../utils/db'
import { respondToQuote } from '../../../utils/repairs'
import { notFound, rateLimit, readValid, securityLog } from '../../../utils/http'
import { notifyQuoteAnswer } from '../../../utils/notify'

const schema = z.strictObject({ decision: z.enum(['approved', 'declined']) })

export default defineEventHandler(async event => {
  rateLimit(event, 'quote-response', 10, 10 * 60_000)
  setHeader(event, 'cache-control', 'no-store')
  const { decision } = await readValid(event, schema)
  const result = respondToQuote(useDb(), String(getRouterParam(event, 'token') ?? ''), decision)
  if ('error' in result) {
    if (result.error === 'not_found') throw notFound()
    throw createError({ statusCode: 409, statusMessage: 'Conflict', data: { message: 'This quote has already been answered. Call or message us to change it.' } })
  }
  notifyQuoteAnswer(useDb(), result.id, decision)
  securityLog('quote_answered', { repair: result.id, decision })
  return { kind: 'repair' as const, ...result.repair }
})
