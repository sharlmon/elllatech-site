import { execFileSync } from 'node:child_process'
import { generateKeyPairSync } from 'node:crypto'
import { mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { it, expect } from 'vitest'

it('restores committed WAL data and refuses corruption and overwrite', () => {
  const dir = mkdtempSync(join(tmpdir(), 'shop-test-'))
  const path = (file: string) => join(dir, file)
  const run = (action: string, ...files: string[]) =>
    execFileSync(process.execPath, ['tools/backup.mjs', action, ...files.map(path)], { stdio: 'pipe' })
  const db = new DatabaseSync(path('live'))
  try {
    const keys = generateKeyPairSync('rsa', { modulusLength: 2048 })
    writeFileSync(path('public'), keys.publicKey.export({ type: 'spki', format: 'pem' }))
    writeFileSync(path('private'), keys.privateKey.export({ type: 'pkcs8', format: 'pem' }))
    db.exec("PRAGMA journal_mode=WAL; CREATE TABLE bookings(ref TEXT); INSERT INTO bookings VALUES ('sample-job')")
    run('snapshot', 'live', 'public', 'archive')
    const bytes = readFileSync(path('archive'))
    expect(bytes.includes('sample-job')).toBe(false)
    run('restore', 'archive', 'private', 'copy')
    const copy = new DatabaseSync(path('copy'))
    try { expect(copy.prepare('SELECT ref FROM bookings').get()?.ref).toBe('sample-job') }
    finally { copy.close() }
    expect(() => run('restore', 'archive', 'private', 'copy')).toThrow()
    bytes[bytes.length - 1] = bytes[bytes.length - 1]! ^ 1
    writeFileSync(path('bad'), bytes)
    expect(() => run('restore', 'bad', 'private', 'unsafe')).toThrow()
    expect(existsSync(path('unsafe'))).toBe(false)
  } finally {
    db.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
