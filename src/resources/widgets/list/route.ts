import { createRoute } from '@hono/zod-openapi'
import { StatusCodes } from 'http-status-codes'
import cacheControl from '../../../middlewares/cache/control.ts'
import documentResponse from '../../../utils/docs/response.ts'
import { select as schema } from '../schemas.ts'
import createPageSchema from '../../../utils/docs/page.ts'
import createListQuerySchema from '../../../utils/docs/params/list.ts'
import WidgetRepository from '../db/repository.ts'
import t from '../../../utils/strings/intl.ts'
import meta from '../meta.ts'

const route = createRoute({
  tags: meta.tags,
  method: 'get',
  path: '/',
  request: {
    query: createListQuerySchema(new WidgetRepository().sortable)
  },
  middleware: [
    cacheControl()
  ],
  responses: {
    ...documentResponse(StatusCodes.OK, t('docs.widgets.list.200.main'), createPageSchema(schema))
  }
})

export default route
