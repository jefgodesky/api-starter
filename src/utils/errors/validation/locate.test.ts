import { describe, it, expect } from 'vitest'
import { type ValidationTargets } from 'hono'
import { IssueLocationSchema, type IssueLocation } from './schemas.ts'
import locateIssue from './locate.ts'

describe('locateIssue', () => {
  const cases: Array<[string, keyof ValidationTargets, IssueLocation]> = [
    ['JSON', 'json', { target: 'body', pointer: '/path/to/issue' }],
    ['a form', 'form', { target: 'body', pointer: '/path/to/issue' }],
    ['the query', 'query', { target: 'query', pointer: '/path/to/issue' }],
    ['a URL param', 'param', { target: 'path', pointer: '/path/to/issue' }],
    ['a header', 'header', { target: 'header', pointer: '/path/to/issue' }],
    ['a cookie', 'cookie', { target: 'cookie', pointer: '/path/to/issue' }]
  ]

  it.each(cases)('can locate an issue in %s', (description, target, expected) => {
    expect(locateIssue(target, ['path', 'to', 'issue'])).toEqual(expected)
  })

  it.each(cases)('follows the right schema for %s', (_description, target) => {
    for (const path of [[], ['sort'], ['a/b', 0, 'c~d']]) {
      expect(IssueLocationSchema.safeParse(locateIssue(target, path)).success).toBe(true)
    }
  })
})
