import { HTTPException } from 'hono/http-exception'
import { statusCodes, type ErrorKey } from './codes.ts'

const createError = (
  key: ErrorKey,
  cause: Record<string, unknown> = {}
): HTTPException => new HTTPException(statusCodes[key], { message: key, cause })

export default createError
