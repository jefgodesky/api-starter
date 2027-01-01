import toSchemas from '../../utils/database/fields/schemas.ts'
import fields from './db/fields.ts'
import table from './db/table.ts'

export const { select, insert, update } = toSchemas(table, fields)
