import { StatusCodes } from 'http-status-codes'
import { ErrorSchema } from '../../errors/schemas.ts'
import { ProblemContentType } from '../../../middlewares/errors/on.ts'
import documentResponse, { type ResponseDocumentation } from '../response.ts'
import createExampleError from '../examples/error.ts'
import t from '../../strings/intl.ts'

export const documentConflict = (
  key: string,
  path: string
): ResponseDocumentation<StatusCodes.CONFLICT, typeof ErrorSchema, typeof ProblemContentType> => {
  const example = createExampleError('conflict', path)
  return documentResponse(StatusCodes.CONFLICT, t(key), ErrorSchema, { mimeType: ProblemContentType, example })
}
