import { type LogLayer } from 'loglayer'
import { honoLogLayer, type HonoAutoLoggingConfig } from '@loglayer/hono'

import type { Router } from '../../types.ts'
import createRouter from './router.js'
import logger from '../../log.ts'
import parseVersion from '../version/parse.ts'
import getRequestId from '../logger/request-id.ts'
import addBaseMiddleware from '../../middlewares/base.ts'
import { registerPaginationParams } from '../docs/params/pagination.ts'

export type API = Router

export interface APIOptions {
  autoLogging?: boolean | HonoAutoLoggingConfig
}

const createAPI = (
  log?: LogLayer,
  { autoLogging = true }: APIOptions = {}
): API => {
  const { path } = parseVersion()
  const { router } = createRouter(path)
  const instance = log ?? logger
  router.use(honoLogLayer({ instance, autoLogging, requestId: getRequestId }))
  addBaseMiddleware(router)
  registerPaginationParams(router)
  return router
}

export default createAPI
