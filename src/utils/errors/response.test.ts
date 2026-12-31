import { describe, it, expect } from 'vitest'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import { HTTPException } from 'hono/http-exception'
import { StatusCodes } from 'http-status-codes'
import createError from './create.ts'
import createErrorResponse from './response.ts'

describe('createErrorResponse', () => {
  const context = { req: { path: '/test' } }

  it('creates a response that describes the error', () => {
    const err = createError('notFound', { type: { cap: 'Test', lower: 'test' } })
    expect(createErrorResponse(err, context)).toEqual({
      title: 'Test Not Found',
      status: StatusCodes.NOT_FOUND,
      detail: 'The requested test at /test could not be found.',
      instance: '/test'
    })
  })

  it('defaults to generic resource', () => {
    const { title, detail } = createErrorResponse(createError('notFound'), context)
    expect(title).toBe('Resource Not Found')
    expect(detail).toBe('The requested resource at /test could not be found.')
  })

  it('reports validation issues', () => {
    const issue = {
      detail: 'Invalid input: expected string, received boolean',
      code: 'invalid_type',
      target: 'body',
      pointer: '/a/str'
    }

    const err = createError('validation', { issues: [issue] })
    expect(createErrorResponse(err, context)).toEqual({
      title: 'Validation failed',
      status: StatusCodes.UNPROCESSABLE_ENTITY,
      detail: 'The submitted data could not be validated. See the `issues` property for more details.',
      instance: '/test',
      issues: [issue]
    })
  })

  it.each([
    [StatusCodes.BAD_REQUEST, 'Bad Request'],
    [StatusCodes.UNAUTHORIZED, 'Unauthorized'],
    [StatusCodes.FORBIDDEN, 'Forbidden'],
    [StatusCodes.CONFLICT, 'Conflict'],
    [StatusCodes.UNSUPPORTED_MEDIA_TYPE, 'Unsupported Media Type'],
    [StatusCodes.UNPROCESSABLE_ENTITY, 'Unprocessable Entity'],
    [StatusCodes.TOO_MANY_REQUESTS, 'Too Many Requests'],
    [StatusCodes.INTERNAL_SERVER_ERROR, 'Internal Server Error'],
    [StatusCodes.SERVICE_UNAVAILABLE, 'Service Unavailable']
  ] as Array<[ContentfulStatusCode, string]>)('creates an error for status %i', (status, title) => {
    const err = new HTTPException(status, { message: 'conflict' })
    const actual = createErrorResponse(err, context)
    expect(actual.status).toBe(status)
    expect(actual).not.toHaveProperty('issues')
  })

  it('handles other errors', () => {
    const actual = createErrorResponse(new Error('Secret'), context)
    expect(actual.status).toBe(StatusCodes.INTERNAL_SERVER_ERROR)
    expect(actual.title).toBe('Internal Server Error')
    expect(JSON.stringify(actual)).not.toContain('Secret')
  })
})
