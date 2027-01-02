import { index, pgTable, unique, uuid, varchar } from 'drizzle-orm/pg-core'
import cols from '../../../utils/database/fields/cols.ts'
import baseFields from '../../../utils/database/repositories/base/fields.ts'
import users from '../../users/db/table.ts'

const table = pgTable('accounts', {
  ...cols(baseFields),
  user: uuid('user').notNull().references(() => users.id, { onDelete: 'cascade' }),
  provider: varchar('provider', { length: 255 }).notNull(),
  account: varchar('account', { length: 255 }).notNull()
}, table => [
  unique().on(table.provider, table.account),
  index().on(table.user)
])

export default table
