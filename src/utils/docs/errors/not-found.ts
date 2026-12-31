import { StatusCodes } from 'http-status-codes'
import { ErrorSchema } from '../../errors/schemas.ts'
import { ProblemContentType } from '../../../middlewares/errors/on.ts'
import documentResponse, { type ResponseDocumentation } from '../response.ts'
import createExampleError from '../examples/error.ts'
import t from '../../strings/intl.ts'

export const documentNotFound = (
  key: string,
  path: string,
  meta: { cap: string, lower: string }
): ResponseDocumentation<StatusCodes.NOT_FOUND, typeof ErrorSchema, typeof ProblemContentType> => {
  const example = createExampleError('notFound', path, { cause: { type: meta } })
  return documentResponse(StatusCodes.NOT_FOUND, t(key), ErrorSchema, { mimeType: ProblemContentType, example })
}
