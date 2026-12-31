import { z } from '@hono/zod-openapi'
import { count, asc, desc, getColumns, type InferSelectModel, type InferInsertModel, type SQL } from 'drizzle-orm'
import { uuid, timestamp, type PgTable, type PgColumn } from 'drizzle-orm/pg-core'
import type { BaseTable, Predicate } from '../../../types.ts'
import { type Database } from '../../../db.ts'
import { type SortField } from '../../../types.ts'
import t from '../../../utils/strings/intl.ts'
import byID from '../predicates/by-id.ts'
import env from '../../../env.ts'

export interface ListOptions {
  offset: number
  limit: number
  where: SQL
  sort: SortField[]
}

export interface Page<R> {
  records: R[]
  total: number
}

export const baseTable = {
  id: uuid().defaultRandom().notNull().primaryKey(),
  created: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updated: timestamp({ withTimezone: true }).defaultNow().notNull()
}

export const baseSchema = {
  id: (schema: z.ZodUUID) => schema.openapi({ description: t('docs.base.id.desc'), example: t('docs.base.id.example') }),
  created: (schema: z.ZodDate) => schema.openapi({ description: t('docs.base.created.desc'), example: t('docs.base.created.example') }),
  updated: (schema: z.ZodDate) => schema.openapi({ description: t('docs.base.updated.desc'), example: t('docs.base.updated.example') })
}

export const serverManagedColumns = Object.fromEntries(
  Object.keys(baseTable).map(key => [key, true])
) as { readonly [K in keyof typeof baseTable]: true }

export const requireFields = <T extends z.ZodObject>(schema: T) =>
  schema.refine(values => Object.keys(values).length > 0, t('errors.schema.update.empty'))

class BaseRepository<T extends BaseTable> {
  constructor (
    protected readonly table: T,
    protected readonly db: Database
  ) {}

  protected get unsortable (): string[] {
    return []
  }

  get sortable (): string[] {
    return Object.keys(getColumns(this.table))
      .filter(key => !this.unsortable.includes(key))
  }

  protected get order (): SQL[] {
    return [desc(this.table.created)]
  }

  private get stabilizeOrder (): SQL {
    return desc(this.table.id)
  }

  private get stableOrder (): SQL[] {
    return [
      ...this.order,
      this.stabilizeOrder
    ]
  }

  private orderBy (sort: SortField[] = []): SQL[] {
    if (sort.length === 0) return this.stableOrder
    const cols = getColumns(this.table) as Record<string, PgColumn>
    const order = sort.filter(({ key }) => this.sortable.includes(key))
      .map(({ key, dir }) => {
        const fn = dir === 'desc' ? desc : asc
        return fn(cols[key])
      })
    return [...order, this.stabilizeOrder]
  }

  protected get t (): PgTable {
    return this.table as PgTable
  }

  async find (where: SQL): Promise<InferSelectModel<T> | null> {
    const [row] = await this.db.select()
      .from(this.t)
      .where(where)
      .orderBy(...this.stableOrder)
      .limit(1)
    return row as InferSelectModel<T> ?? null
  }

  async get (
    id: string,
    predicate: Predicate<T> = byID
  ): Promise<InferSelectModel<T> | null> {
    return await this.find(predicate(this.table, id))
  }

  async list ({
    where,
    sort,
    offset = 0,
    limit = env.DEFAULT_PAGE_SIZE ?? 10
  }: Partial<ListOptions> = {}): Promise<Page<InferSelectModel<T>>> {
    const records = await this.db.select().from(this.t).where(where).orderBy(...this.orderBy(sort)).offset(offset).limit(limit) as Array<InferSelectModel<T>>
    const [{ total }] = await this.db.select({ total: count() }).from(this.t).where(where)
    return { records, total }
  }

  async create (
    values: InferInsertModel<T>
  ): Promise<InferSelectModel<T>> {
    const [row] = await this.db.insert(this.t).values(values).returning()
    return row as InferSelectModel<T>
  }

  async update (
    id: string,
    values: Partial<InferInsertModel<T>>,
    predicate: Predicate<T> = byID
  ): Promise<InferSelectModel<T> | null> {
    const [row] = await this.db.update(this.t)
      .set(values)
      .where(predicate(this.table, id))
      .returning()
    return row as InferSelectModel<T> ?? null
  }

  async delete (
    id: string,
    predicate: Predicate<T> = byID
  ): Promise<boolean> {
    const row = await this.db.delete(this.t)
      .where(predicate(this.table, id))
      .returning({ id: this.table.id })
    return row.length > 0
  }
}

export default BaseRepository
