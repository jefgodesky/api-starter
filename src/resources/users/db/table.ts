import { pgTable } from 'drizzle-orm/pg-core'
import cols from '../../../utils/database/fields/cols.ts'
import baseFields from '../../../utils/database/repositories/base/fields.ts'

const table = pgTable('users', cols(baseFields))

export default table
