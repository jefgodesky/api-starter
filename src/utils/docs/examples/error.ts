import { type ErrorResponse, type ValidationErrorResponse } from '../../errors/schemas.ts'
import { type Issue } from '../../errors/validation/schemas.ts'
import { type ErrorKey } from '../../errors/codes.ts'
import createError, { type ErrorCause } from '../../errors/create.ts'
import createErrorResponse from '../../errors/response.ts'
import versionPath from '../../version/path.ts'

const createExampleError = (
  key: ErrorKey,
  path: string,
  options: {
    cause?: ErrorCause
    issues?: Issue[]
  } = {}
): ErrorResponse | ValidationErrorResponse => {
  const { cause, issues } = options
  const context = { req: { path: versionPath(path) } }
  const err = createError(key, {
    ...cause,
    ...(issues === undefined ? {} : { issues })
  })
  return createErrorResponse(err, context)
}

export default createExampleError
