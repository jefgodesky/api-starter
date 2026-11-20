import captureLogs, { type LogCapture } from './logs.ts'
import createAPI, { type API } from '../routers/api.ts'

interface TestAPI {
  api: API,
  logs: LogCapture
}

const createTestAPI = (): TestAPI => {
  const logs = captureLogs()
  const api = createAPI(logs.logger, { autoLogging: false })
  return { api, logs }
}

export default createTestAPI
