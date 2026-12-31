import { describe, it, expect } from 'vitest'
import { OpenAPIHono } from '@hono/zod-openapi'
import { SLUG_PATTERN } from '../../utils/strings/slugs/to.ts'
import { insert, update } from './schemas.ts'

describe('Widget schemas', () => {
  const title = 'Test'

  describe('insert', () => {
    it('requires a title', () => {
      expect(insert.safeParse({}).success).toBe(false)
    })

    it('trims the title', () => {
      expect(insert.parse({ title: '  Test  ' }).title).toBe(title)
    })

    it.each([
      ['is omitted', { title }],
      ['is null', { title, slug: null }],
      ['is valid', { title, slug: 'my-widget-2' }],
      ['has non-Latin characters', { title, slug: '日本語' }]
    ])('accepts input when the slug %s', (_desc, input) => {
      expect(insert.safeParse(input).success).toBe(true)
    })

    it.each([
      ['is empty', ''],
      ['has invalid characters', 'Hello World/?#'],
      ['starts with a hyphen', '-test'],
      ['ends with a hyphen', 'test-'],
      ['is a UUID', crypto.randomUUID()],
      ['is too long', 'a'.repeat(256)]
    ])('rejects input when the slug %s', (_desc, slug) => {
      expect(insert.safeParse({ title, slug }).success).toBe(false)
    })
  })

  it.each([
    ['insert', insert],
    ['update', update]
  ])('documents the slug pattern for %s', (name, schema) => {
    const api = new OpenAPIHono()
    api.openAPIRegistry.register(name, schema)
    const doc = api.getOpenAPIDocument({ openapi: '3.0.0', info: { title: 'Test', version: '1' } })
    expect(doc.components?.schemas?.[name]).toHaveProperty('properties.slug.pattern', SLUG_PATTERN.source)
  })

  describe('update', () => {
    it('accepts a single field', () => {
      expect(update.parse({ title })).toEqual({ title })
    })

    it('accepts null to remove a value', () => {
      expect(update.parse({ description: null })).toEqual({ description: null })
    })

    it('rejects a null slug', () => {
      expect(update.safeParse({ slug: null }).success).toBe(false)
    })

    it('rejects an empty update', () => {
      expect(update.safeParse({}).success).toBe(false)
    })
  })
})
