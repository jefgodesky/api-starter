import { describe, it, expect } from 'vitest'
import { HTTPException } from 'hono/http-exception'
import { StatusCodes } from 'http-status-codes'
import { type Issue } from './schemas.ts'
import getIssues from './issues.ts'

describe('getIssues', () => {
  const issue: Issue = {
    detail: 'Invalid input: expected number, received string',
    code: 'invalid_type',
    target: 'body',
    pointer: '/num'
  }

  const createException = (cause?: unknown): HTTPException => {
    return new HTTPException(StatusCodes.UNPROCESSABLE_ENTITY, { message: 'validation', cause })
  }

  it.each([
    ['there is no cause', undefined],
    ['issues doesn’t exist', { context: {} }],
    ['issues isn’t an array', { issues: false }],
    ['there are zero issues', { issues: [] }]
  ] as Array<[string, unknown]>)('returns null when %s', (_description, cause) => {
    expect(getIssues(createException(cause))).toBeNull()
  })

  it('returns issues provided', () => {
    const issues = [issue]
    expect(getIssues(createException({ issues }))).toBe(issues)
  })
})
