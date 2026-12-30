import getRoot from '../strings/root.ts'

const getDocsLinks = (): string => {
  return [
    `<${getRoot()}/docs>; rel="service-doc"`,
    `<${getRoot()}/openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"`
  ].join(', ')
}

export default getDocsLinks
