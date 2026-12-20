import { count, desc, type InferSelectModel, type InferInsertModel, type SQL } from 'drizzle-orm'
import { uuid, char, timestamp, type PgTable, type PgColumn } from 'drizzle-orm/pg-core/index'
import { type Database } from '../../../db.ts'
import byID from '../predicates/by-id.ts'
import env from '../../../env.ts'

export type BaseTable = PgTable & {
  id: PgColumn
  created: PgColumn
  updated: PgColumn
}

export interface ListOptions {
  offset: number
  limit: number
  where: SQL
}

export interface Page<R> {
  records: R[]
  total: number
}

export const baseTable = {
  id: uuid().defaultRandom().primaryKey(),
  permissions: char({ length: 2 }).default('64').notNull(),
  created: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updated: timestamp({ withTimezone: true }).defaultNow().notNull()
}

class BaseRepository<T extends BaseTable> {
  constructor (
    protected readonly table: T,
    protected readonly db: Database
  ) {}

  protected get order (): SQL[] {
    return [desc(this.table.created)]
  }

  private get stableOrder (): SQL[] {
    return [
      ...this.order,
      desc(this.table.id)
    ]
  }

  private get t (): PgTable {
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

  async get (id: string): Promise<InferSelectModel<T> | null> {
    return await this.find(byID(this.table, id))
  }

  async list ({
    where,
    offset = 0,
    limit = env.DEFAULT_PAGE_SIZE ?? 10
  }: Partial<ListOptions> = {}): Promise<Page<InferSelectModel<T>>> {
    const [records, [{ total }]] = await Promise.all([
      this.db.select().from(this.t).where(where).orderBy(...this.stableOrder).offset(offset).limit(limit),
      this.db.select({ total: count() }).from(this.t).where(where)
    ])
    return {
      records: records as Array<InferSelectModel<T>>,
      total
    }
  }

  async create (
    values: InferInsertModel<T>
  ): Promise<InferSelectModel<T>> {
    const [row] = await this.db.insert(this.t).values(values).returning()
    return row as InferSelectModel<T>
  }

  async update (
    id: string,
    values: Partial<InferInsertModel<T>>
  ): Promise<InferSelectModel<T> | null> {
    const [row] = await this.db.update(this.t)
      .set(values)
      .where(byID(this.table, id))
      .returning()
    return row as InferSelectModel<T> ?? null
  }

  async delete (id: string): Promise<boolean> {
    const row = await this.db.delete(this.t)
      .where(byID(this.table, id))
      .returning({ id: this.table.id })
    return row.length > 0
  }
}

export default BaseRepository
