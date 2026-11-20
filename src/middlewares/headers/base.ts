import { createMiddleware } from 'hono/factory'
import getDocsLinks from './docs.ts'

const setBaseHeaders = createMiddleware(async (c, next) => {
  c.header('Link', getDocsLinks())
  await next()
})

export default setBaseHeaders
