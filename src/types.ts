import { type HonoLogLayerVariables } from '@loglayer/hono'
import {
  OpenAPIHono,
  type RouteConfig,
  type RouteConfigToEnv,
  type RouteHandler
} from '@hono/zod-openapi'
import { type JWTPayload } from 'hono/utils/jwt/types'
import type { PgColumn, PgColumnBuilder, PgTable, PgAsyncDatabase } from 'drizzle-orm/pg-core'
import { type NodePgQueryResultHKT } from 'drizzle-orm/node-postgres'

export interface APIVariables extends HonoLogLayerVariables {
  client?: JWTPayload
}

export interface APIEnv {
  Variables: APIVariables
}

export type Router = OpenAPIHono<APIEnv>

export interface RouterMeta {
  readonly resource: string
  readonly path: string
  router: Router
}

export type APIRouteHandler<R extends RouteConfig> = RouteHandler<R, APIEnv & RouteConfigToEnv<R>>

export interface SortField {
  key: string
  dir: 'asc' | 'desc'
}

export type Database = PgAsyncDatabase<NodePgQueryResultHKT, any>
  id: PgColumn
export type Refinement = (schema: any) => z.ZodType

export interface Field {
  column: PgColumnBuilder
  output: Refinement
  input: Refinement | false
  create: Refinement | false
}

export type Predicate<T extends BaseTable> = (table: T, id: string) => SQL
