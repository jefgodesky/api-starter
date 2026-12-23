import { type DrizzleQueryError } from 'drizzle-orm'
import { type DatabaseError } from 'pg'

const isNotUniqueError = (err: unknown): boolean => {
  return ((err as DrizzleQueryError)?.cause as DatabaseError)?.code === '23505'
}

export default isNotUniqueError
