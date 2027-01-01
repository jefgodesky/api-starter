import { z, ZodError } from 'zod'
import tags from 'language-tags'

const DEFAULT_AUTH_SECRET = 'do-not-use'

const EnvSchema = z.object({
  NODE_ENV: z.string().default('development'),
  BASE_URL: z.string().default('http://localhost:8000'),
  AUTH_SECRET: z.string().min(32).default(DEFAULT_AUTH_SECRET),
  MAX_PAGE_SIZE: z.coerce.number().default(100),
  DEFAULT_PAGE_SIZE: z.coerce.number().default(10),
  DEFAULT_LANG: z.string()
    .default('en-US')
    .superRefine((value, ctx) => {
      const tag = tags(value)
      if (tag.valid()) return
      for (const err of tag.errors()) {
        ctx.addIssue({ code: 'custom', message: err.message })
      }
    })
    .transform(v => tags(v).format()),
  RUN_STUDIO: z.stringbool().default(false),
  RUN_INT_TESTS: z.stringbool().default(false),
  RETURN_STACK_TRACE: z.stringbool().default(false),
  PRETTY_LOGS: z.stringbool().default(false),
  MIN_LOG_LEVEL: z.literal(['trace', 'debug', 'info', 'warn', 'error', 'fatal'])
    .default('warn'),
  POSTGRES_USER: z.string().default('postgres'),
  POSTGRES_PASSWORD: z.string().default('password'),
  POSTGRES_DB: z.string().default('api'),
  POSTGRES_HOST: z.string().default('postgres'),
  POSTGRES_PORT: z.coerce.number().default(5432)
}).refine(({ NODE_ENV, AUTH_SECRET }) => NODE_ENV !== 'production' || AUTH_SECRET !== DEFAULT_AUTH_SECRET, {
  path: ['AUTH_SECRET'],
  message: 'Set a unique AUTH_SECRET.'
})

export type Environment = z.infer<typeof EnvSchema>
let env: Environment

try {
  env = EnvSchema.parse(process.env)
} catch (e) {
  console.error('❌ Invalid environment variables')
  console.error(z.prettifyError(e as ZodError))
  process.exit(1)
}

export default env
