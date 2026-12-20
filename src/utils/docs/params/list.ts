import PaginationQuerySchema from './pagination.ts'
import createSortQuerySchema from './sort.ts'

const createListQuerySchema = (sortable: readonly string[]) =>
  PaginationQuerySchema.extend(createSortQuerySchema(sortable).shape)

export default createListQuerySchema
