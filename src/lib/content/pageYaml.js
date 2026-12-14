import fs from 'fs'
import path from 'path'
import {parse} from 'yaml'

const PAGES_DIR = path.join(process.cwd(), 'content', 'pages')

/** Read a `content/pages` document. Production uses these files directly. */
export function loadPageYaml(fileName) {
  try {
    const doc = parse(fs.readFileSync(path.join(PAGES_DIR, fileName), 'utf8'))
    if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return null
    return doc
  } catch (err) {
    if (err?.code === 'ENOENT') return null
    throw err
  }
}
