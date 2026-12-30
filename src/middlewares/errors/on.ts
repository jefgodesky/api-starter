import { type ErrorHandler } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { StatusCodes } from 'http-status-codes'
import createErrorResponse from '../../utils/errors/response.ts'
import getErrorStatus from '../../utils/errors/status.ts'
import copyHeaders from '../../utils/headers/copy.ts'

export const ProblemContentType = 'application/problem+json'

const onError: ErrorHandler = (err, context) => {
  const status = getErrorStatus(err)
  if (status === StatusCodes.INTERNAL_SERVER_ERROR) context.var.logger.withError(err).error('Unhandled error')

  if (err instanceof HTTPException && err.res) copyHeaders(err.res.headers, context)
  return context.json(createErrorResponse(err, context), status, {
    'Content-Type': ProblemContentType
  })
}

export default onError
