import getRoot from '../strings/root.ts'
import createLinks from './links.ts'

const getDocsLinks = (): string => {
  const doc = { url: `${getRoot()}/docs`, rel: 'service-doc' }
  const desc = { url: `${getRoot()}/openapi.json`, rel: 'service-desc', type: 'application/vnd.oai.openapi+json' }
  return createLinks(doc, desc)
}

export default getDocsLinks
