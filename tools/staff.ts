// Staff accounts, managed from the server's command line (there is no sign-up page on purpose).
//   pnpm staff add <username> [--admin]    asks for a password (at least 12 characters)
//   pnpm staff password <username>         sets a new password and signs them out everywhere
//   pnpm staff disable <username>          stops the account and signs it out
//   pnpm staff enable <username>
//   pnpm staff list
// Uses DATA_DIR like the server does.
import { createInterface } from 'node:readline'
import { useDb } from '../server/utils/db'
import { hashPassword, MIN_PASSWORD_LENGTH } from '../server/utils/password'

// One prompt for the whole run. Typing is hidden on a terminal; piped input (scripts) also works.
const tty = process.stdin.isTTY === true
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: tty })
const lines = rl[Symbol.asyncIterator]()
let muted = false
const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream }
const write = out._writeToOutput?.bind(rl)
if (write) out._writeToOutput = (s: string) => { if (!muted) write(s) }

async function askHidden(question: string): Promise<string> {
  process.stdout.write(question)
  muted = tty
  const next = await lines.next()
  muted = false
  if (tty) process.stdout.write('\n')
  if (next.done) throw new Error('No password given.')
  return String(next.value)
}

async function newPassword() {
  const first = await askHidden(`Password (at least ${MIN_PASSWORD_LENGTH} characters): `)
  const second = await askHidden('Type it again: ')
  if (first !== second) throw new Error('The two passwords are different.')
  return hashPassword(first)
}

const [command, username, flag] = process.argv.slice(2)
const db = useDb()
const valid = (u?: string) => !!u && /^[a-z0-9._-]{3,40}$/i.test(u)

async function main() {
  switch (command) {
    case 'add': {
      if (!valid(username)) throw new Error('Usernames are 3 to 40 letters, digits, dots, dashes or underscores.')
      const hash = await newPassword()
      db.prepare('INSERT INTO staff (username, password_hash, role, created_at) VALUES (?, ?, ?, ?)').run(username!, hash, flag === '--admin' ? 'admin' : 'staff', Date.now())
      console.log(`Added ${username} (${flag === '--admin' ? 'admin' : 'staff'}).`)
      break
    }
    case 'password': {
      const row = db.prepare('SELECT id FROM staff WHERE username = ?').get(username ?? '') as { id: number } | undefined
      if (!row) throw new Error('No such user.')
      const hash = await newPassword()
      db.prepare('UPDATE staff SET password_hash = ?, failed_logins = 0, locked_until = NULL WHERE id = ?').run(hash, row.id)
      db.prepare('DELETE FROM sessions WHERE staff_id = ?').run(row.id)
      console.log(`New password set for ${username}; signed out everywhere.`)
      break
    }
    case 'disable':
    case 'enable': {
      const row = db.prepare('SELECT id FROM staff WHERE username = ?').get(username ?? '') as { id: number } | undefined
      if (!row) throw new Error('No such user.')
      db.prepare('UPDATE staff SET active = ? WHERE id = ?').run(command === 'enable' ? 1 : 0, row.id)
      if (command === 'disable') db.prepare('DELETE FROM sessions WHERE staff_id = ?').run(row.id)
      console.log(`${username} ${command}d.`)
      break
    }
    case 'list': {
      const rows = db.prepare('SELECT username, role, active, last_login_at FROM staff ORDER BY username').all() as { username: string; role: string; active: number; last_login_at: number | null }[]
      for (const r of rows) console.log(`${r.username.padEnd(20)} ${r.role.padEnd(6)} ${r.active ? 'active  ' : 'disabled'} last sign-in: ${r.last_login_at ? new Date(r.last_login_at).toISOString() : 'never'}`)
      if (!rows.length) console.log('No staff yet. Add one with: pnpm staff add <username> --admin')
      break
    }
    default:
      console.log('Usage: pnpm staff add <username> [--admin] | password <username> | disable <username> | enable <username> | list')
  }
}

main()
  .catch(error => {
    console.error(error instanceof Error ? error.message : 'Something went wrong.')
    process.exitCode = 1
  })
  .finally(() => rl.close())
