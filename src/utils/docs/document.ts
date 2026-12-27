import { Scalar } from '@scalar/hono-api-reference'
import { type API } from '../routers/api.ts'
import versionPath from '../version/path.ts'
import getOpenAPI from './openapi.ts'

type Bindings = {
  ENVIRONMENT: string
}

const document = (api: API): void => {
  api.get('/openapi.json', c => {
    return c.json(getOpenAPI(api), 200, {
      'Content-Type': 'application/vnd.oai.openapi+json'
    })
  })

  api.get('/docs', Scalar<{ Bindings: Bindings }>(c => ({
    url: versionPath('/openapi.json'),
    theme: 'bluePlanet',
    layout: 'modern',
    orderSchemaPropertiesBy: 'preserve',
    agent: { disabled: true }
  })))
}

export default document
