import { join } from 'node:path'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import db from './db.ts'
import logger from './log.ts'

try {
  await migrate(db, { migrationsFolder: join(import.meta.dirname, 'migrations') })
  logger.info('Migrations applied')
} catch (err) {
  logger.withError(err).error('Migrations failed')
  process.exitCode = 1
} finally {
  await db.$client.end()
}
