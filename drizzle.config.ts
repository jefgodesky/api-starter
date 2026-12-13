import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  out: './src/migrations',
  schema: './src/resources/**/db.ts',
  dialect: 'postgresql'
})
