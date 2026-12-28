import type { ErrorHandler } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { StatusCodes } from 'http-status-codes'
import createError from '../../utils/errors/create.ts'
import createErrorResponse from '../../utils/errors/response.ts'

const keys: Partial<Record<number, string>> = {
  [StatusCodes.UNSUPPORTED_MEDIA_TYPE]: 'contentType'
}

const onError: ErrorHandler = (err, c) => {
  const key = err instanceof HTTPException && err.status in keys ? keys[err.status] as string : err.message
  const x = err instanceof HTTPException && !key
    ? err
    : createError(key, { context: c })
  if (x.status === StatusCodes.INTERNAL_SERVER_ERROR) c.var.logger.withError(err).error('Unhandled error')
  return c.json(createErrorResponse(x), x.status, {
    'Content-Type': 'application/problem+json'
  })
}

export default onError
