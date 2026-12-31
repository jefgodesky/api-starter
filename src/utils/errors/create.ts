import { HTTPException } from 'hono/http-exception'
import { statusCodes, type ErrorKey } from './codes.ts'

export interface ErrorCause {
  type?: { cap: string, lower: string }
  [key: string]: unknown
}

const createError = (
  key: ErrorKey,
  cause: ErrorCause = {}
): HTTPException => new HTTPException(statusCodes[key], { message: key, cause })

export default createError
