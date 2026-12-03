import { type LogLayer } from 'loglayer'

import type { Router } from '../../types.ts'
import createRouter, { type RouterOptions } from './router.js'
import applyCaching from '../../middlewares/cache/apply.ts'
import parseVersion from '../version/parse.ts'
import onError from '../../middlewares/errors/on.ts'
import notFound from '../../middlewares/errors/404.ts'

export type API = Router

const createAPI = (
  logger?: LogLayer,
  options?: RouterOptions
): API => {
  const { path } = parseVersion()
  const { router } = createRouter(path, logger, options)
  applyCaching(router)
  router.onError(onError)
  router.notFound(notFound)
  return router
}

export default createAPI
