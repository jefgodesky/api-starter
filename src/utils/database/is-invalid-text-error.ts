import { type DrizzleQueryError } from 'drizzle-orm'
import { type DatabaseError } from 'pg'

const isInvalidTextError = (err: unknown): boolean => {
  return ((err as DrizzleQueryError)?.cause as DatabaseError)?.code === '22021'
}

export default isInvalidTextError
