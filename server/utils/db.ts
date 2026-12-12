// One SQLite file for the whole business (low volume, easy to back up). Opened on first use, with
// the migrations applied. DATA_DIR sets where it lives; on the server it must be outside the web root.
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { MIGRATIONS } from '../db/migrations'

let db: DatabaseSync | null = null

export function migrate(database: DatabaseSync) {
  database.exec('CREATE TABLE IF NOT EXISTS schema_migrations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at INTEGER NOT NULL)')
  const done = new Set((database.prepare('SELECT id FROM schema_migrations').all() as { id: number }[]).map(r => r.id))
  for (const m of MIGRATIONS) {
    if (done.has(m.id)) continue
    transaction(database, () => {
      database.exec(m.sql)
      database.prepare('INSERT INTO schema_migrations (id, name, applied_at) VALUES (?, ?, ?)').run(m.id, m.name, Date.now())
    })
  }
}

export function openDb(path: string) {
  const database = new DatabaseSync(path)
  database.exec('PRAGMA foreign_keys = ON')
  database.exec('PRAGMA busy_timeout = 5000')
  if (path !== ':memory:') database.exec('PRAGMA journal_mode = WAL')
  migrate(database)
  return database
}

export function useDb() {
  if (!db) {
    const dir = process.env.DATA_DIR || join(process.cwd(), '.data')
    mkdirSync(dir, { recursive: true, mode: 0o700 })
    db = openDb(join(dir, 'elllatech.sqlite'))
  }
  return db
}

/** For tests and scripts: use a given database (for example an in-memory one). */
export function setDb(database: DatabaseSync | null) {
  db = database
}

/** Runs fn inside a transaction and rolls back if it throws. */
export function transaction<T>(database: DatabaseSync, fn: () => T): T {
  // Job creation can join the outer submission transaction. Errors propagate to its owner.
  if (database.isTransaction) return fn()
  database.exec('BEGIN IMMEDIATE')
  try {
    const result = fn()
    database.exec('COMMIT')
    return result
  } catch (error) {
    database.exec('ROLLBACK')
    throw error
  }
}
