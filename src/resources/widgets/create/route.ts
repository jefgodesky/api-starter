import { createRoute } from '@hono/zod-openapi'
import { StatusCodes } from 'http-status-codes'
import documentRequest from '../../../utils/docs/request.ts'
import documentResponse from '../../../utils/docs/response.ts'
import { insert, select } from '../schemas.ts'
import t from '../../../utils/strings/intl.ts'

const route = createRoute({
  tags: [t('docs.widgets.name')],
  method: 'post',
  path: '/',
  request: {
    body: documentRequest(t('docs.widgets.create.request.body'), insert, { required: true })
  },
  responses: {
    ...documentResponse(StatusCodes.OK, t('docs.widgets.create.200.main'), select)
  }
})

export default route
