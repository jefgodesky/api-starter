import { serve } from '@hono/node-server'
import getRoot from './utils/strings/root.js'
import logger from './log.ts'
import api from './api.ts'

const server = serve({
  fetch: api.fetch,
  port: 8000
}, () => {
  console.log(`⚡ API is running at ${getRoot()}`)
})

const shutdown = (
  signal: NodeJS.Signals
): void => {
  logger.info(`${signal} received, shutting down`)
  server.close(err => process.exit(err ? 1 : 0))
  setTimeout(() => process.exit(1), 8000).unref()
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
