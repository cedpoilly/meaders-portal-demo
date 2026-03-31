import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from '~~/drizzle/schema'

type DatabaseClient = ReturnType<typeof drizzle<typeof schema>>
type SqlClient = ReturnType<typeof postgres>

declare global {
  // eslint-disable-next-line no-var
  var __meadersDb: DatabaseClient | undefined
  // eslint-disable-next-line no-var
  var __meadersSql: SqlClient | undefined
}

function resolveDatabaseUrl() {
  return process.env.DATABASE_URL || useRuntimeConfig().databaseUrl
}

export function createDatabaseClient(databaseUrl: string) {
  const sql = postgres(databaseUrl, {
    prepare: false
  })

  return {
    sql,
    db: drizzle(sql, { schema })
  }
}

export function useDb() {
  const databaseUrl = resolveDatabaseUrl()

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not configured.')
  }

  if (!globalThis.__meadersDb || !globalThis.__meadersSql) {
    const { db, sql } = createDatabaseClient(databaseUrl)
    globalThis.__meadersDb = db
    globalThis.__meadersSql = sql
  }

  return globalThis.__meadersDb
}

export function getDatabaseUrl() {
  return resolveDatabaseUrl()
}
