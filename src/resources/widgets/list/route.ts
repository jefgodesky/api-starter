import { z } from '@hono/zod-openapi'
import { createRoute } from '@hono/zod-openapi'
import { StatusCodes } from 'http-status-codes'
import cacheControl from '../../../middlewares/cache/control.ts'
import documentResponse from '../../../utils/docs/response.ts'
import { select as schema } from '../schemas.ts'
import createListQuerySchema from '../../../utils/docs/params/list.ts'
import WidgetRepository from '../db/repository.ts'
import t from '../../../utils/strings/intl.ts'

const page = z.object({
  records: z.array(schema),
  total: z.int().min(0)
})

const route = createRoute({
  tags: [t('docs.widgets.name')],
  method: 'get',
  path: '/',
  request: {
    query: createListQuerySchema(new WidgetRepository().sortable)
  },
  middleware: [
    cacheControl()
  ],
  responses: {
    ...documentResponse(StatusCodes.OK, t('docs.widgets.list.200.main'), page)
  }
})

export default route
