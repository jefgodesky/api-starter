import { type API } from '../routers/api.ts'
import pkg from '../../../package.json' with { type: 'json' }

const getOpenAPI = (api: API) => {
  return api.getOpenAPIDocument({
    openapi: '3.2.1',
    info: {
      version: pkg.version,
      title: 'API Starter'
    }
  })
}

export default getOpenAPI
