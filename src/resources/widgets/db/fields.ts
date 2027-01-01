import { text } from 'drizzle-orm/pg-core'
import field from '../../../utils/database/fields/field.ts'
import sluggerFields from '../../../utils/database/repositories/slugger/fields.ts'
import t from '../../../utils/strings/intl.ts'

const fields = {
  ...sluggerFields,
  description: field({
    column: text(),
    output: schema => schema.min(1).openapi({ description: t('docs.widgets.fields.description.desc'), example: t('docs.widgets.fields.description.example') })
  })
}

export default fields
