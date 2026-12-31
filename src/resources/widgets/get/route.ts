import { createRoute } from '@hono/zod-openapi'
import { StatusCodes } from 'http-status-codes'
import { ErrorSchema } from '../../../utils/errors/schemas.ts'
import { ProblemContentType } from '../../../middlewares/errors/on.ts'
import documentResponse from '../../../utils/docs/response.ts'
import createRefPathSchema from '../../../utils/docs/params/ref.ts'
import exampleError from '../../../utils/docs/examples/error.ts'
import { select } from '../schemas.ts'
import t from '../../../utils/strings/intl.ts'
import meta from '../meta.ts'

const nowhere = exampleError('notFound', meta.examples.nowhere, {
  cause: { type: meta.type }
})

const route = createRoute({
  tags: meta.tags,
  method: 'get',
  path: '/{ref}',
  request: {
    params: createRefPathSchema()
  },
  responses: {
    ...documentResponse(StatusCodes.OK, t('docs.widgets.get.200.main'), select),
    ...documentResponse(StatusCodes.NOT_FOUND, t('docs.widgets.get.404.main'), ErrorSchema, {
      mimeType: ProblemContentType,
      example: nowhere
    })
  }
})

export default route
