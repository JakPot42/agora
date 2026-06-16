import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema'
import path from 'path'

const DB_PATH =
  process.env.AGORA_DB_PATH ??
  (process.env.NODE_ENV === 'production'
    ? '/tmp/agora.db'
    : path.join(process.cwd(), 'agora.db'))

declare global {
  // eslint-disable-next-line no-var
  var _agoraSqlite: Database.Database | undefined
}

function openDb(): Database.Database {
  const sqlite = new Database(DB_PATH)
  sqlite.pragma('journal_mode = WAL')
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS claims (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      author TEXT NOT NULL DEFAULT 'Anonymous',
      category TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS nodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      label TEXT NOT NULL,
      description TEXT NOT NULL,
      strength REAL NOT NULL,
      claim_ids TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS edges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_id INTEGER NOT NULL,
      target_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      label TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS deliberations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      edge_id INTEGER NOT NULL,
      value_a TEXT NOT NULL,
      value_b TEXT NOT NULL,
      bridge_proposal TEXT NOT NULL,
      reasoning TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `)
  return sqlite
}

const sqlite = global._agoraSqlite ?? openDb()
if (process.env.NODE_ENV !== 'production') global._agoraSqlite = sqlite

export const db = drizzle(sqlite, { schema })
