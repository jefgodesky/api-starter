import { type ContentfulStatusCode } from 'hono/utils/http-status'
import { HTTPException } from 'hono/http-exception'
import { StatusCodes } from 'http-status-codes'
import isInvalidTextError from '../database/is-invalid-text-error.ts'
import isNotUniqueError from '../database/is-not-unique-error.ts'

const getErrorStatus = (
  err: Error
): ContentfulStatusCode => {
  if (isNotUniqueError(err)) return StatusCodes.CONFLICT
  if (isInvalidTextError(err)) return StatusCodes.BAD_REQUEST
  if (err instanceof HTTPException) return err.status
  return StatusCodes.INTERNAL_SERVER_ERROR
}

export default getErrorStatus
