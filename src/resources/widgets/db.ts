import { pgTable, uuid, varchar, text, timestamp } from 'drizzle-orm/pg-core/index'

const table = pgTable('widgets', {
  id: uuid().defaultRandom().primaryKey(),
  name: varchar({ length: 255 }).notNull(),
  description: text(),
  created: timestamp().defaultNow().notNull(),
  updated: timestamp().defaultNow().$onUpdate(() => new Date()).notNull()
})

export default table
