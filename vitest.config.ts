import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    exclude: [
      ...configDefaults.exclude,
      '**/dist/**'
    ],
    env: {
      LANG: 'en-US',
      BASE_URL: 'http://localhost:8080'
    }
  }
})
