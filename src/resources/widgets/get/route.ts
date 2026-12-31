import { createRoute } from '@hono/zod-openapi'
import { StatusCodes } from 'http-status-codes'
import { documentNotFound } from '../../../utils/docs/errors/index.ts'
import documentResponse from '../../../utils/docs/response.ts'
import createRefPathSchema from '../../../utils/docs/params/ref.ts'
import { select } from '../schemas.ts'
import t from '../../../utils/strings/intl.ts'
import meta from '../meta.ts'

const route = createRoute({
  tags: meta.tags,
  method: 'get',
  path: '/{ref}',
  request: {
    params: createRefPathSchema()
  },
  responses: {
    ...documentResponse(StatusCodes.OK, t('docs.widgets.get.200.main'), select),
    ...documentNotFound('docs.widgets.get.404.main', meta.examples.nowhere, meta.type)
  }
})

export default route
