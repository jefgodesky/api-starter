import { StatusCodes } from 'http-status-codes'
import { ValidationErrorSchema } from '../../../errors/schemas.ts'
import { ProblemContentType } from '../../../../middlewares/errors/on.ts'
import documentResponse, { type ResponseDocumentation } from '../../response.ts'
import createExampleError from '../../examples/error.ts'
import t from '../../../strings/intl.ts'

export const documentValidationQueryError = (
  key: string,
  path: string
): ResponseDocumentation<StatusCodes.UNPROCESSABLE_ENTITY, typeof ValidationErrorSchema, typeof ProblemContentType> => {
  const example = createExampleError('validation', path, {
    issues: [{ target: 'query', pointer: '/sort', detail: 'Invalid string: must match pattern /^(title|-title)(,(title|-title))*$/', code: 'invalid_format' }]
  })
  return documentResponse(StatusCodes.UNPROCESSABLE_ENTITY, t(key), ValidationErrorSchema, { mimeType: ProblemContentType, example })
}
