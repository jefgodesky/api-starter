import { OpenAPIHono } from '@hono/zod-openapi'
import { type HonoAutoLoggingConfig } from '@loglayer/hono'
import { type APIEnv, type RouterMeta } from '../../types.ts'
import defaultHook from '../../middlewares/errors/validation.ts'

export interface RouterOptions {
  autoLogging?: boolean | HonoAutoLoggingConfig
}

const createRouter = (
  resource: string = ''
): RouterMeta => {
  const path = `/${resource}`
  const router = new OpenAPIHono<APIEnv>({ strict: false, defaultHook }).basePath(path)

  return { resource, path, router }
}

export default createRouter
