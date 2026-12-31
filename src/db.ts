import { drizzle } from 'drizzle-orm/node-postgres'
import { type PgAsyncDatabase } from 'drizzle-orm/pg-core'
import { type NodePgQueryResultHKT } from 'drizzle-orm/node-postgres'
import connection from './utils/database/credentials.ts'

const db = drizzle({ connection })
export default db
export type Database = PgAsyncDatabase<NodePgQueryResultHKT, any>
