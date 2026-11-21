import { secureHeaders } from 'hono/secure-headers'
import { requestId } from 'hono/request-id'
import { cors } from 'hono/cors'

import createAPI from './utils/routers/api.js'
import logger from './log.js'
import corsConfig from './middlewares/headers/cors.ts'
import document from './utils/docs/document.ts'
import setBaseHeaders from './middlewares/headers/base.ts'

import { type RouterMeta } from './types.ts'
import createRootRouter from './resources/root/router.ts'

const api = createAPI(logger)
api.use(secureHeaders())
api.use('*', cors(corsConfig))
api.use('*', requestId())
api.use(setBaseHeaders)
document(api)

const routers: RouterMeta[] = []

for (const { router } of routers) {
  api.route('/', router)
}

const root = createRootRouter(routers)
api.route('/', root)

export default api
