import { pgTable } from 'drizzle-orm/pg-core'
import cols from '../../../utils/database/fields/cols.ts'
import fields from './fields.ts'

const table = pgTable('widgets', cols(fields))

export default table
