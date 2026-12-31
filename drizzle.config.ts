import { defineConfig } from 'drizzle-kit'
import credentials from './src/utils/database/credentials'
import env from './src/env'

if (process.argv.includes('studio') && !env.RUN_STUDIO) {
  throw new Error('Drizzle Studio is disabled.')
}

export default defineConfig({
  out: './src/migrations',
  schema: './src/resources/**/db/table.ts',
  dialect: 'postgresql',
  dbCredentials: { ...credentials, ssl: false }
})
