/**
 * Tina binds the datalayer with listen(port, "localhost"), which often becomes
 * IPv6-only (::1). The client uses connect(port) → 127.0.0.1, so indexing fails.
 * Force IPv4 until upstream ships a fix.
 */
import {promises as fs} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const target = path.join(root, 'node_modules', '@tinacms', 'cli', 'dist', 'index.js')

const before = 'dbServer.listen(port, "localhost");'
const after = 'dbServer.listen(port, "127.0.0.1");'

let src
try {
  src = await fs.readFile(target, 'utf8')
} catch (err) {
  if (err?.code === 'ENOENT') {
    console.warn('[patch-tina-datalayer] @tinacms/cli not installed; skip')
    process.exit(0)
  }
  throw err
}

if (src.includes(after)) {
  console.log('[patch-tina-datalayer] already applied')
  process.exit(0)
}
if (!src.includes(before)) {
  console.warn('[patch-tina-datalayer] listen(port, "localhost") not found; skip')
  process.exit(0)
}

await fs.writeFile(target, src.replace(before, after), 'utf8')
console.log('[patch-tina-datalayer] patched datalayer listen → 127.0.0.1')
