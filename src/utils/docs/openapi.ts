import { type API } from '../routers/api.ts'
import pkg from '../../../package.json' with { type: 'json' }

const getOpenAPI = (api: Pick<API, 'getOpenAPI31Document'>) => {
  return api.getOpenAPI31Document({
    openapi: '3.2.1',
    info: {
      version: pkg.version,
      title: 'API Starter'
    }
  })
}

export default getOpenAPI
