import { STATUS_CODES } from 'node:http'
import { HTTPException } from 'hono/http-exception'
import { type ErrorResponse, type ValidationErrorResponse } from './schemas.ts'
import { statusCodes, errorKeys } from './codes.ts'
import getErrorCause from './cause.ts'
import getErrorStatus from './status.ts'
import getIssues from './validation/issues.ts'
import t from '../strings/intl.ts'

const createErrorResponse = (
  err: Error,
  context: { req: { path: string } }
): ErrorResponse | ValidationErrorResponse => {
  const status = getErrorStatus(err)
  const isHTTPException = err instanceof HTTPException
  const issues = isHTTPException && status === statusCodes.validation ? getIssues(err) : null

  const key = status === statusCodes.validation && !issues ? undefined : errorKeys.get(status)
  const prefix = `errors.http.${key ?? 'generic'}`
  const data = {
    type: { cap: t('errors.notFound.cap'), lower: t('errors.notFound.lower') },
    ...(isHTTPException ? getErrorCause(err) : {}),
    reason: STATUS_CODES[status] ?? 'Error',
    context
  }

  return {
    title: t(`${prefix}.title`, data),
    detail: t(`${prefix}.detail`, data),
    status,
    instance: context.req.path,
    ...(issues ? { issues } : {})
  }
}

export default createErrorResponse
