import { createMiddleware } from 'hono/factory'

const noStore = createMiddleware(
  async (c, next) => {
    await next()
    if (!c.res.headers.has('Cache-Control')) {
      c.res.headers.set('Cache-Control', 'no-store')
    }
  })

export default noStore
