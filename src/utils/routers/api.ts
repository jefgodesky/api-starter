import { type LogLayer } from 'loglayer'
import { honoLogLayer } from '@loglayer/hono'

import type { Router } from '../../types.ts'
import createRouter, { type RouterOptions } from './router.js'
import logger from '../../log.ts'
import parseVersion from '../version/parse.ts'
import getRequestId from '../logger/request-id.ts'
import addBaseMiddleware from '../../middlewares/base.ts'

export type API = Router

const createAPI = (
  log?: LogLayer,
  { autoLogging = true }: RouterOptions = {}
): API => {
  const { path } = parseVersion()
  const { router } = createRouter(path)
  const instance = log ?? logger
  router.use(honoLogLayer({ instance, autoLogging, requestId: getRequestId }))
  addBaseMiddleware(router)
  return router
}

export default createAPI
