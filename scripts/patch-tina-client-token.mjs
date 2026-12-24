/**
 * Tina writes the content token into `tina/__generated__/client.ts`.
 * Keep that secret on the server by reading it from the environment instead.
 */
import {existsSync, readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const clientPath = path.join(root, 'tina', '__generated__', 'client.ts')

if (!existsSync(clientPath)) {
  console.warn('[patch-tina-client-token] generated client missing; skip')
  process.exit(0)
}

const before = readFileSync(clientPath, 'utf8')
const after = before.replace(
  /token:\s*(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|process\.env\.TINA_TOKEN \|\| "null")/,
  'token: process.env.TINA_TOKEN || "null"',
)

if (after === before && !after.includes('process.env.TINA_TOKEN')) {
  throw new Error('Could not rewrite the generated Tina client token')
}

if (after !== before) writeFileSync(clientPath, after)
