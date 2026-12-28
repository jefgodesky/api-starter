import { type ErrorResponse, type ValidationErrorResponse } from '../../errors/schemas.ts'
import { type Issue } from '../../errors/validation/schemas.ts'
import createError from '../../errors/create.ts'
import createErrorResponse from '../../errors/response.ts'
import versionPath from '../../version/path.ts'

const exampleError = (
  key: string,
  path: string,
  options: {
    cause?: Record<string, unknown>
    issues?: Issue[]
  } = {}
): ErrorResponse | ValidationErrorResponse => {
  const { cause, issues } = options
  const context = { req: { path: versionPath(path) } }
  const err = createError(key, {
    ...cause,
    context,
    ...(issues === undefined ? {} : { issues })
  })
  return createErrorResponse(err)
}

export default exampleError
