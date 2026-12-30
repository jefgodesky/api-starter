import { drizzle } from 'drizzle-orm/node-postgres'
import { type PgAsyncDatabase } from 'drizzle-orm/pg-core/index'
import { type NodePgQueryResultHKT } from 'drizzle-orm/node-postgres'
import getDBURL from './utils/strings/db-url.ts'

const db = drizzle(getDBURL())
export default db
export type Database = PgAsyncDatabase<NodePgQueryResultHKT, any>
