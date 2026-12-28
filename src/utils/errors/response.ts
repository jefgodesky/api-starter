import { HTTPException } from 'hono/http-exception'
import { getNestedValue, isString } from '@revolutionarygamesco/common'
import { type ErrorResponse, type ValidationErrorResponse } from './schemas.ts'
import { ValidationCauseSchema } from './validation/schemas.ts'
import getErrorCause from './cause.ts'
import t from '../strings/intl.ts'

const createErrorResponse = (
  err: HTTPException
): ErrorResponse | ValidationErrorResponse => {
  const prefix = `errors.http.${err.message}`
  const cause = getErrorCause(err)
  const title = t(`${prefix}.title`, cause)
  const detail = t(`${prefix}.detail`, cause)

  const path = getNestedValue(cause, 'context.req.path')
  const instance = isString(path) ? path : null

  const base = { title, detail, status: err.status }
  const withInstance = instance ? { ...base, instance } : base
  const validation = ValidationCauseSchema.safeParse(cause)
  return validation.success
    ? { ...withInstance, issues: validation.data.issues }
    : withInstance
}

export default createErrorResponse
