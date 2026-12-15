import { expect } from 'vitest'
import { type API } from '../routers/api.ts'
import getRoot from '../strings/root.ts'
import parseLink from './link.ts'

export const expectLinkDocs = (str: string): void => {
  const links = parseLink(str)
  const serviceDocs = links.filter(({ url, rel }) => url === `${getRoot()}/docs` && rel === 'service-doc')
  const openapi = links.filter(({ url, rel }) => url === `${getRoot()}/openapi.json` && rel === 'service-desc')

  expect(serviceDocs).toHaveLength(1)
  expect(openapi).toHaveLength(1)
  expect(openapi[0].params?.type).toBe('application/vnd.oai.openapi+json')
}

const expectLinkHeaderDocs = async (
  api: API,
  path: string
): Promise<void> => {
  const res = await api.request(path)
  expectLinkDocs(res.headers.get('Link') ?? '')
}

export default expectLinkHeaderDocs
