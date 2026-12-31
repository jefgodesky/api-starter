import { createRoute } from '@hono/zod-openapi'
import { StatusCodes } from 'http-status-codes'
import { ErrorSchema, ValidationErrorSchema } from '../../../utils/errors/schemas.ts'
import { ProblemContentType } from '../../../middlewares/errors/on.ts'
import documentResponse from '../../../utils/docs/response.ts'
import documentRequest from '../../../utils/docs/request.ts'
import createRefPathSchema from '../../../utils/docs/params/ref.ts'
import exampleError from '../../../utils/docs/examples/error.ts'
import { select, update } from '../schemas.ts'
import t from '../../../utils/strings/intl.ts'
import meta from '../meta.ts'

const conflict = exampleError('conflict', meta.examples.single)
const nowhere = exampleError('notFound', meta.examples.nowhere, {
  cause: { type: meta.type }
})
const validation = exampleError('validation', meta.examples.single, {
  issues: [{ target: 'body', pointer: '/title', detail: 'Too big: expected string to have <=255 characters', code: 'too_big' }]
})

const route = createRoute({
  tags: meta.tags,
  method: 'patch',
  path: '/{ref}',
  request: {
    params: createRefPathSchema(),
    body: documentRequest(t('docs.widgets.update.request.body'), update, { required: true })
  },
  responses: {
    ...documentResponse(StatusCodes.OK, t('docs.widgets.update.200.main'), select),
    ...documentResponse(StatusCodes.NOT_FOUND, t('docs.widgets.update.404.main'), ErrorSchema, {
      mimeType: ProblemContentType,
      example: nowhere
    }),
    ...documentResponse(StatusCodes.CONFLICT, t('docs.widgets.update.409.main'), ErrorSchema, {
      mimeType: ProblemContentType,
      example: conflict
    }),
    ...documentResponse(StatusCodes.UNPROCESSABLE_ENTITY, t('docs.widgets.update.422.main'), ValidationErrorSchema, {
      mimeType: ProblemContentType,
      example: validation
    })
  }
})

export default route
