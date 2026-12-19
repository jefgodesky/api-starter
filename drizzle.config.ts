import { defineConfig } from 'drizzle-kit'
import getDBURL from './src/utils/strings/db-url'
import env from './src/env'

if (process.argv.includes('studio') && !env.RUN_STUDIO) {
  throw new Error('Drizzle Studio is disabled.')
}

export default defineConfig({
  out: './src/migrations',
  schema: './src/resources/**/db/table.ts',
  dialect: 'postgresql',
  dbCredentials: { url: getDBURL() }
})
