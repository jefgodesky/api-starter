import { describe, it, expect } from 'vitest'
import { StatusCodes } from 'http-status-codes'
import createError from './create.ts'
import createErrorResponse from './response.ts'

describe('createErrorResponse', () => {
  const cause = { type: { cap: 'Test', lower: 'test' }, context: { req: { path: '/test' } } }

  it('creates a response that describes the error', () => {
    const err = createError('notFound', cause)
    const actual = createErrorResponse(err)
    expect(actual).toEqual({
      title: 'Test Not Found',
      status: StatusCodes.NOT_FOUND,
      detail: 'The requested test at /test could not be found.',
      instance: '/test'
    })
  })

  it('reports validation issues', () => {
    const issue = {
      detail: 'Invalid input: expected string, received boolean',
      code: 'invalid_type',
      target: 'body',
      pointer: '/a/str'
    }

    const validation = { ...cause, issues: [issue] }
    const err = createError('validation', validation)
    const actual = createErrorResponse(err)
    expect(actual).toEqual({
      title: 'Validation failed',
      status: StatusCodes.UNPROCESSABLE_ENTITY,
      detail: 'The submitted data could not be validated. See the `issues` property for more details.',
      instance: '/test',
      issues: [issue]
    })
  })
})
