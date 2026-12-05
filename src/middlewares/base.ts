import { secureHeaders } from 'hono/secure-headers'
import { requestId } from 'hono/request-id'
import { cors } from 'hono/cors'
import { type Router } from '../types.ts'
import corsConfig from './headers/cors.ts'
import setBaseHeaders from './headers/base.ts'
import applyCaching from './cache/apply.ts'
import onError from './/errors/on.ts'
import notFound from './/errors/404.ts'

const addBaseMiddleware = (router: Router) => {
  router.use(secureHeaders())
  router.use('*', cors(corsConfig))
  router.use('*', requestId())
  router.use(setBaseHeaders)

  applyCaching(router)

  router.onError(onError)
  router.notFound(notFound)
}

export default addBaseMiddleware
