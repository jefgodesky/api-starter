import { type ErrorHandler } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { StatusCodes } from 'http-status-codes'
import createError from '../../utils/errors/create.ts'
import createErrorResponse from '../../utils/errors/response.ts'
import isNotUniqueError from '../../utils/database/is-not-unique-error.ts'

export const ProblemContentType = 'application/problem+json'

const keys: Partial<Record<number, string>> = {
  [StatusCodes.UNSUPPORTED_MEDIA_TYPE]: 'contentType'
}

const onError: ErrorHandler = (err, context) => {
  let x: HTTPException

  if (isNotUniqueError(err)) {
    x = createError('conflict', { context })
  } else if (err instanceof HTTPException && keys[err.status]) {
    x = createError(keys[err.status] ?? err.message, { context })
  } else if (err instanceof HTTPException) {
    x = err
  } else {
    x = createError(err.message, { context })
  }

  if (x.status === StatusCodes.INTERNAL_SERVER_ERROR) context.var.logger.withError(err).error('Unhandled error')
  return context.json(createErrorResponse(x), x.status, {
    'Content-Type': ProblemContentType
  })
}

export default onError
