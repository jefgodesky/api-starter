import { HTTPException } from 'hono/http-exception'
import { getNestedValue, isString } from '@revolutionarygamesco/common'
import { type ErrorResponse } from './schemas.ts'
import getErrorCause from './cause.ts'
import t from '../strings/intl.ts'

const createErrorResponse = (
  err: HTTPException
): ErrorResponse => {
  const prefix = `errors.http.${err.message}`
  const cause = getErrorCause(err)
  const title = t(`${prefix}.title`, cause)
  const detail = t(`${prefix}.detail`, cause)

  const path = getNestedValue(cause, 'context.req.path')
  const instance = isString(path) ? path : null

  const base = { title, detail, status: err.status }
  return instance
    ? { ...base, instance }
    : base
}

export default createErrorResponse
