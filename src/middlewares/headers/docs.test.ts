import { describe, it, expect } from 'vitest'
import getRoot from '../../utils/strings/root.ts'
import getDocsLinks from './docs.ts'

describe('getDocsLinks', () => {
  it.each([
    ['documentation', `<${getRoot()}/docs>; rel="service-doc"`],
    ['specification', `<${getRoot()}/openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"`]
  ] as Array<[string, string]>)('returns a link to %s', (_description, expected) => {
    const links = getDocsLinks().split(',').map(l => l.trim())
    expect(links).toContain(expected)
  })
})
