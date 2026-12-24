import {readdirSync} from 'fs'
import path from 'path'
import {loadTinaGalleryPayload} from './loadGallery'

/** Load every gallery YAML document so Cloud preview can open items without a local API. */
export async function loadAllTinaGalleryPayloads() {
  const dir = path.join(process.cwd(), 'content', 'gallery', 'items')
  let files = []
  try {
    files = readdirSync(dir).filter((name) => name.endsWith('.yaml') || name.endsWith('.yml'))
  } catch {
    return {}
  }
  const payloads = {}
  await Promise.all(
    files.map(async (name) => {
      const slug = name.replace(/\.(ya?ml)$/i, '')
      const payload = await loadTinaGalleryPayload(slug)
      if (payload) payloads[slug] = payload
    }),
  )
  return payloads
}
