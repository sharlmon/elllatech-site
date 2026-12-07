import { describe, expect, it } from 'vitest'
import { openDb } from '../server/utils/db'
import { hashPassword } from '../server/utils/password'
import { checkCredentials } from '../server/utils/auth'

async function setup() {
  const db = openDb(':memory:')
  db.prepare("INSERT INTO staff (username, password_hash, role, created_at) VALUES ('Owner', ?, 'admin', 0)").run(await hashPassword('a long test passphrase'))
  return db
}

describe('staff sign-in', () => {
  it('accepts the right password, with any username capitalisation', async () => {
    const db = await setup()
    expect(await checkCredentials(db, 'owner', 'a long test passphrase')).toMatchObject({ username: 'Owner', role: 'admin' })
  })

  it('gives the same answer for a wrong password and an unknown user', async () => {
    const db = await setup()
    expect(await checkCredentials(db, 'owner', 'wrong')).toBeNull()
    expect(await checkCredentials(db, 'nobody', 'wrong')).toBeNull()
  })

  it('locks the account after repeated failures, even against the right password', async () => {
    const db = await setup()
    for (let i = 0; i < 8; i++) await checkCredentials(db, 'owner', 'wrong')
    expect(await checkCredentials(db, 'owner', 'a long test passphrase')).toBeNull()
    db.exec('UPDATE staff SET locked_until = 1')
    expect(await checkCredentials(db, 'owner', 'a long test passphrase')).not.toBeNull()
  })

  it('refuses disabled accounts', async () => {
    const db = await setup()
    db.exec('UPDATE staff SET active = 0')
    expect(await checkCredentials(db, 'owner', 'a long test passphrase')).toBeNull()
  })
})
