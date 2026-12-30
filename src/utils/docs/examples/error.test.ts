import { describe, expect, it } from 'vitest'
import { StatusCodes } from 'http-status-codes'
import exampleError from './error.ts'
import versionPath from '../../version/path.ts'
import t from '../../strings/intl.ts'

describe('exampleError', () => {
  it('builds an example error response', () => {
    expect(exampleError('conflict', 'widgets')).toEqual({
      title: t('errors.http.conflict.title'),
      detail: t('errors.http.conflict.detail'),
      status: StatusCodes.CONFLICT,
      instance: versionPath('widgets')
    })
  })

  it('interpolates the cause', () => {
    const actual = exampleError('notFound', 'widgets/test', { cause: { type: { cap: 'Widget', lower: 'widget' } } })
    expect(actual.title).toBe('Widget Not Found')
    expect(actual.status).toBe(StatusCodes.NOT_FOUND)
  })

  it('includes validation issues', () => {
    const issues = [{ target: 'body' as const, pointer: '/title', detail: 'Too long', code: 'too_big' }]
    const actual = exampleError('validation', 'widgets', { issues })
    expect(actual.status).toBe(StatusCodes.UNPROCESSABLE_ENTITY)
    expect(actual).toHaveProperty('issues', issues)
  })
})
