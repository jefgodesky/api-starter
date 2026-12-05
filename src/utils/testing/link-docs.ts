import { expect } from 'vitest'
import { type API } from '../routers/api.ts'
import getRoot from '../strings/root.ts'

const expectLinkHeaderDocs = async (
  api: API,
  path: string
): Promise<void> => {
  const res = await api.request(path)
  const link = res.headers.get('Link') ?? ''
  const links = link.split(',').map(l => l.trim())

  expect(links).toContain(`<${getRoot()}/docs>; rel="service-doc"`)
  expect(links).toContain(`<${getRoot()}/openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"`)
}

export default expectLinkHeaderDocs
