import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

export function dataDirectory() {
  return resolve(/*turbopackIgnore: true*/ process.env.MATERIALMATCH_DATA_DIR || '.data')
}

/** Serialize competing writers across processes. Do not await inside a transaction. */
export function write<T>(db: DatabaseSync, work: () => T): T {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = work()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function connect(directory = dataDirectory()) {
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(join(directory, 'market.sqlite'))
  db.exec('PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;')
  write(db, () => {
    db.exec('CREATE TABLE IF NOT EXISTS migrations (file TEXT PRIMARY KEY) STRICT')
    const applied = db.prepare('SELECT file FROM migrations WHERE file = ?')
    const record = db.prepare('INSERT INTO migrations VALUES (?)')
    const root = join(process.cwd(), 'migrations')
    for (const file of readdirSync(root)
      .filter((file) => file.endsWith('.sql'))
      .sort()) {
      if (applied.get(file)) continue
      db.exec(readFileSync(join(root, file), 'utf8'))
      record.run(file)
    }
  })
  return db
}

let connection: DatabaseSync | undefined
export function database() {
  return (connection ??= connect())
}
