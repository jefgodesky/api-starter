import { createRoute } from '@hono/zod-openapi'
import { StatusCodes } from 'http-status-codes'
import { ErrorSchema, ValidationErrorSchema } from '../../../utils/errors/schemas.ts'
import { ProblemContentType } from '../../../middlewares/errors/on.ts'
import documentRequest from '../../../utils/docs/request.ts'
import documentResponse from '../../../utils/docs/response.ts'
import exampleError from '../../../utils/docs/examples/error.ts'
import { insert, select } from '../schemas.ts'
import t from '../../../utils/strings/intl.ts'

const conflict = exampleError('conflict', 'widgets')
const validation = exampleError('validation', 'widgets', {
  issues: [{ target: 'body', pointer: '/title', detail: 'Too big: expected string to have <=255 characters', code: 'too_big' }]
})

const route = createRoute({
  tags: [t('docs.widgets.name')],
  method: 'post',
  path: '/',
  request: {
    body: documentRequest(t('docs.widgets.create.request.body'), insert, { required: true })
  },
  responses: {
    ...documentResponse(StatusCodes.OK, t('docs.widgets.create.200.main'), select),
    ...documentResponse(StatusCodes.CONFLICT, t('docs.widgets.create.409.main'), ErrorSchema, {
      mimeType: ProblemContentType,
      example: conflict
    }),
    ...documentResponse(StatusCodes.UNPROCESSABLE_ENTITY, t('docs.widgets.create.422.main'), ValidationErrorSchema, {
      mimeType: ProblemContentType,
      example: validation
    })
  }
})

export default route
