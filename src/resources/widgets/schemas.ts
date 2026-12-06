import { z } from '@hono/zod-openapi'

const schema = z.object({
  name: z.string(),
  description: z.string()
})

export default schema
