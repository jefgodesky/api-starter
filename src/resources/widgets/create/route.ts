import { createRoute } from '@hono/zod-openapi'
import { StatusCodes } from 'http-status-codes'
import documentResponse from '../../../utils/docs/response.ts'
import { insert, select } from '../schemas.ts'
import t from '../../../utils/strings/intl.ts'

const route = createRoute({
  tags: [t('docs.widgets.name')],
  method: 'post',
  path: '/',
  request: {
    body: {
      content: { 'application/json': { schema: insert } },
      required: true
    }
  },
  responses: {
    ...documentResponse(StatusCodes.OK, t('docs.widgets.create.200.main'), select)
  }
})

export default route
