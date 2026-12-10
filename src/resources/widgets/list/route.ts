import { createRoute } from '@hono/zod-openapi'
import { StatusCodes } from 'http-status-codes'
import cacheControl from '../../../middlewares/cache/control.ts'
import documentResponse from '../../../utils/docs/response.ts'
import schema from '../schemas.ts'
import t from '../../../utils/strings/intl.ts'

const route = createRoute({
  tags: [t('docs.widgets.name')],
  method: 'get',
  path: '/',
  middleware: [
    cacheControl()
  ],
  responses: {
    ...documentResponse(StatusCodes.OK, t('docs.widgets.get.200.main'), schema)
  }
})

export default route
