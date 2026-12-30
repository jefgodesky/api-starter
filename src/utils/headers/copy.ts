import { type Context } from 'hono'

const bodyHeaders = new Set([
  'content-type',
  'content-length',
  'content-encoding',
  'transfer-encoding',
  'etag'
])

const copyHeaders = (headers: Headers, context: Context): void => {
  for (const [name, value] of headers) {
    if (bodyHeaders.has(name)) continue
    context.header(name, value, { append: name === 'set-cookie' })
  }
}

export default copyHeaders
