import { etag } from 'hono/etag'
import type { Hono } from 'hono'
import type { APIEnv } from '../../types.ts'
import noStore from './nostore.ts'

const applyCaching = (router: Hono<APIEnv>): void => {
  router.use(etag())
  router.use(noStore)
}

export default applyCaching
