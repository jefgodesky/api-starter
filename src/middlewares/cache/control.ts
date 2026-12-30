import { createMiddleware } from 'hono/factory'
import type { APIEnv } from '../../types.ts'
import toCacheControl, { type CachePolicy } from '../../utils/headers/control.ts'

const cacheControl = (
  policy: CachePolicy = { maxAge: 300, staleWhileRevalidate: 300 }
) =>
  createMiddleware<APIEnv>(async (c, next) => {
    await next()
    if (c.res.status !== 200) return
    const authenticated = c.get('client') !== undefined
    c.res.headers.set('Cache-Control', toCacheControl(policy, authenticated))
  })

export default cacheControl
