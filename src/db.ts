import { drizzle } from 'drizzle-orm/node-postgres'
import connection from './utils/database/credentials.ts'

const db = drizzle({ connection })
export default db
