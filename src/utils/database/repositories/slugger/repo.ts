import { type InferInsertModel, type InferSelectModel } from 'drizzle-orm'
import { type DatabaseTable } from '../../../../types.ts'
import { type Predicate } from '../base/fields.ts'
import type sluggerFields from './fields.ts'
import toSlug from '../../../strings/slugs/to.ts'
import byRef from '../../predicates/by-ref.ts'
import BaseRepository from '../base/repo.ts'

export type SluggerTable = DatabaseTable<typeof sluggerFields>

class SluggerRepository<T extends SluggerTable> extends BaseRepository<T> {
  async create (
    values: InferInsertModel<T>
  ): Promise<InferSelectModel<T>> {
    const { title, slug } = values as { title: string, slug?: string | null }
    return await super.create({
      ...values,
      slug: slug ?? toSlug(title)
    })
  }

  async get (
    id: string,
    predicate: Predicate<T> = byRef
  ): Promise<InferSelectModel<T> | null> {
    return super.get(id, predicate)
  }

  async update (
    id: string,
    values: Partial<InferInsertModel<T>>,
    predicate: Predicate<T> = byRef
  ): Promise<InferSelectModel<T> | null> {
    return super.update(id, values, predicate)
  }

  async delete (
    id: string,
    predicate: Predicate<T> = byRef
  ): Promise<boolean> {
    return super.delete(id, predicate)
  }
}

export default SluggerRepository
