// Node 24. Only the public key belongs on the application host.
import { backup, DatabaseSync } from 'node:sqlite'
import { createCipheriv, createDecipheriv, publicEncrypt, privateDecrypt, randomBytes, randomUUID } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync, copyFileSync, constants } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

process.umask(0o077)
const [operation, input, keyFile, target] = process.argv.slice(2)
const dir = mkdtempSync(join(tmpdir(), 'elllatech-'))
const snapshot = join(dir, 'snapshot.sqlite')

function check() {
  const db = new DatabaseSync(snapshot, { readOnly: true })
  try {
    if (db.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok' ||
        db.prepare('PRAGMA foreign_key_check').get() ||
        !db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='bookings'").get()) {
      throw new Error('Invalid shop snapshot')
    }
  } finally { db.close() }
}

async function save() {
  const source = new DatabaseSync(input, { readOnly: true })
  try { await backup(source, snapshot) } finally { source.close() }
  check()
  const secret = randomBytes(32)
  const wrapped = publicEncrypt({ key: readFileSync(keyFile), oaepHash: 'sha256' }, secret)
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', secret, iv)
  const body = Buffer.concat([cipher.update(readFileSync(snapshot)), cipher.final()])
  const header = Buffer.from('ELL1--')
  header.writeUInt16BE(wrapped.length, 4)
  const archive = Buffer.concat([header, wrapped, iv, cipher.getAuthTag(), body])
  if (operation === 'snapshot') {
    writeFileSync(target, archive, { flag: 'wx' })
    return
  }
  if (!/^[a-zA-Z0-9][a-zA-Z0-9.-]*$/.test(target)) throw new Error('Use an SSH host alias')
  const name = new Date().toISOString().slice(0, 10) + '-' + randomUUID() + '.ell'
  writeFileSync(join(dir, name), archive)
  function transfer(commands) {
    execFileSync('sftp', ['-oStrictHostKeyChecking=yes', '-oBatchMode=yes', '-oConnectTimeout=15',
      '-b', '-', target], { cwd: dir, input: commands, timeout: 300000, stdio: ['pipe', 'ignore', 'pipe'] })
  }
  transfer(`put ${name} ${name}.part\nget ${name}.part verify\n`)
  if (!readFileSync(join(dir, 'verify')).equals(archive)) throw new Error('Transfer failed')
  transfer(`rename ${name}.part ${name}\n`)
}

function restore() {
  const data = readFileSync(input)
  if (data.subarray(0, 4).toString() !== 'ELL1') throw new Error('Unexpected format')
  const end = 6 + data.readUInt16BE(4)
  const secret = privateDecrypt({ key: readFileSync(keyFile), oaepHash: 'sha256' }, data.subarray(6, end))
  const decipher = createDecipheriv('aes-256-gcm', secret, data.subarray(end, end + 12))
  decipher.setAuthTag(data.subarray(end + 12, end + 28))
  writeFileSync(snapshot, Buffer.concat([decipher.update(data.subarray(end + 28)), decipher.final()]))
  check()
  copyFileSync(snapshot, target, constants.COPYFILE_EXCL)
}

try {
  if (!target) throw new Error('Missing arguments')
  if (operation === 'restore') restore()
  else if (operation === 'snapshot' || operation === 'send') await save()
  else throw new Error('Unknown action')
} catch {
  console.error('ELLLATECH backup or restore failed. Check database, keys, destination and free space.')
  process.exitCode = 1
} finally {
  rmSync(dir, { recursive: true, force: true })
}
