import { describe, it, expect } from 'vitest'
import { Context } from 'hono'
import parseLink, { type LinkData } from '../testing/link.ts'
import getDocsLinks from '../headers/docs.ts'
import env from '../../env.ts'
import addPaginationLinks from './header.ts'

describe('addPaginationLinks', () => {
  const base = `${env.BASE_URL}/v1/tests`
  const limit = 5

  const createContext = (query: string = ''): Context =>
    new Context(new Request(`${base}${query}`))

  const getLinks = (context: Context): LinkData[] =>
    parseLink(context.body(null).headers.get('Link') ?? '')

  it('adds pagination links to the Link header', () => {
    const context = createContext('?i=20&n=5')
    addPaginationLinks(context, { offset: 20, limit, total: 99 })
    expect(getLinks(context)).toEqual([
      { url: `${base}?n=5`, rel: 'first' },
      { url: `${base}?i=95&n=5`, rel: 'last' },
      { url: `${base}?i=15&n=5`, rel: 'prev' },
      { url: `${base}?i=25&n=5`, rel: 'next' }
    ])
  })

  it('preserves other links', () => {
    const context = createContext('?i=20&n=5')
    const docs = getDocsLinks()
    context.header('Link', docs)
    addPaginationLinks(context, { offset: 20, limit, total: 99 })
    expect(getLinks(context)).toEqual([
      { url: 'http://localhost:8080/v1/docs', rel: 'service-doc' },
      { url: 'http://localhost:8080/v1/openapi.json', rel: 'service-desc', params: { type: 'application/vnd.oai.openapi+json' } },
      { url: `${base}?n=5`, rel: 'first' },
      { url: `${base}?i=95&n=5`, rel: 'last' },
      { url: `${base}?i=15&n=5`, rel: 'prev' },
      { url: `${base}?i=25&n=5`, rel: 'next' }
    ])
  })
})
