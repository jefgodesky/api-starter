import { defineConfig } from 'drizzle-kit'
import getDBURL from './src/utils/strings/db-url'

export default defineConfig({
  out: './src/migrations',
  schema: './src/resources/**/db.ts',
  dialect: 'postgresql',
  dbCredentials: { url: getDBURL() }
})
