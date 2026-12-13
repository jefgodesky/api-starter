import { z } from '@hono/zod-openapi'

const schema = z.object({
  name: z.string().max(255),
  description: z.string()
})

export default schema
