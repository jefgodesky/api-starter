import { type ContentfulStatusCode } from 'hono/utils/http-status'
import { StatusCodes } from 'http-status-codes'

export const statusCodes = {
  badRequest: StatusCodes.BAD_REQUEST,
  unauthorized: StatusCodes.UNAUTHORIZED,
  forbidden: StatusCodes.FORBIDDEN,
  notFound: StatusCodes.NOT_FOUND,
  conflict: StatusCodes.CONFLICT,
  contentType: StatusCodes.UNSUPPORTED_MEDIA_TYPE,
  validation: StatusCodes.UNPROCESSABLE_ENTITY,
  other: StatusCodes.INTERNAL_SERVER_ERROR
} as const satisfies Record<string, ContentfulStatusCode>

export const errorKeys = new Map<number, string>(
  Object.entries(statusCodes).map(([key, status]) => [status, key])
)

export type ErrorKey = keyof typeof statusCodes
