import { z } from '@hono/zod-openapi'
import { pgTable, uuid, varchar, text, timestamp } from 'drizzle-orm/pg-core/index'

export const table = pgTable('widgets', {
  id: uuid().defaultRandom().primaryKey(),
  name: varchar({ length: 255 }).notNull(),
  description: text(),
  created: timestamp().defaultNow().notNull(),
  updated: timestamp().defaultNow().$onUpdate(() => new Date()).notNull()
})

const schema = z.object({
  name: z.string().max(255),
  description: z.string()
})

export default schema
