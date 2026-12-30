import { describe, beforeEach, it, expect } from 'vitest'
import { Context } from 'hono'
import copyHeaders from './copy.ts'

describe('copyHeaders', () => {
  let context: Context

  beforeEach(() => {
    context = new Context(new Request('http://localhost/test'))
  })

  it('copies headers to the response', () => {
    copyHeaders(new Headers({ 'WWW-Authenticate': 'Bearer', 'Retry-After': '60' }), context)
    const { headers } = context.body(null)
    expect(headers.get('WWW-Authenticate')).toBe('Bearer')
    expect(headers.get('Retry-After')).toBe('60')
  })

  it.each([
    'Content-Type',
    'Content-Length',
    'Content-Encoding',
    'Transfer-Encoding',
    'ETag'
  ])('doesn’t copy %s', (name) => {
    copyHeaders(new Headers({ [name]: 'test' }), context)
    expect(context.body(null).headers.has(name)).toBe(false)
  })

  it('keeps existing headers', () => {
    context.header('Link', '</docs>; rel="help"')
    copyHeaders(new Headers({ 'Retry-After': '60' }), context)
    expect(context.body(null).headers.get('Link')).toBe('</docs>; rel="help"')
  })

  it('replaces existing headers of the same name', () => {
    context.header('Retry-After', '10')
    copyHeaders(new Headers({ 'Retry-After': '60' }), context)
    expect(context.body(null).headers.get('Retry-After')).toBe('60')
  })

  it('appends cookies', () => {
    context.header('Set-Cookie', 'a=1')
    copyHeaders(new Headers([['Set-Cookie', 'b=2'], ['Set-Cookie', 'c=3']]), context)
    expect(context.body(null).headers.getSetCookie()).toEqual(['a=1', 'b=2', 'c=3'])
  })
})
