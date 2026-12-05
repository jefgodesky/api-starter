import { type LogLayer } from 'loglayer'

import type { Router } from '../../types.ts'
import createRouter, { type RouterOptions } from './router.js'
import parseVersion from '../version/parse.ts'
import addBaseMiddleware from '../../middlewares/base.ts'

export type API = Router

const createAPI = (
  logger?: LogLayer,
  options?: RouterOptions
): API => {
  const { path } = parseVersion()
  const { router } = createRouter(path, logger, options)
  addBaseMiddleware(router)
  return router
}

export default createAPI
