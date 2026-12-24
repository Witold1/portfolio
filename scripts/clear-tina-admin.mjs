/**
 * `tinacms build` writes a static admin into public/admin.
 * Next then serves that folder at /admin and hides the Vite admin from
 * `tinacms dev`, which breaks local editing, visual preview, and media.
 */
import {existsSync, rmSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const adminDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'admin')
if (existsSync(adminDir)) {
  rmSync(adminDir, {recursive: true, force: true})
  console.log('[clear-tina-admin] removed public/admin so local dev can use the Vite admin')
}
