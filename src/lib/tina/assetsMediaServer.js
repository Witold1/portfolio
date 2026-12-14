import {existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync} from 'fs'
import path from 'path'

const DEFAULT_MEDIA_BASE = 'https://witold1.github.io/witold1-blog-assets'
const CACHE_MS = 60_000
const MAX_BYTES = 100 * 1024 * 1024
const ALLOWED_EXT = new Set([
  'webp',
  'jpg',
  'jpeg',
  'png',
  'gif',
  'svg',
  'mp4',
  'webm',
  'ogg',
  'ogv',
  'mov',
  'm4v',
])

const MIME = {
  webp: 'image/webp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  mp4: 'video/mp4',
  webm: 'video/webm',
  ogg: 'video/ogg',
  ogv: 'video/ogg',
  mov: 'video/quicktime',
  m4v: 'video/mp4',
}

let manifestCache = null

function mediaBaseUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_MEDIA_BASE_URL
  if (typeof fromEnv === 'string' && fromEnv.trim()) return fromEnv.trim().replace(/\/+$/, '')
  return DEFAULT_MEDIA_BASE
}

function cdnUrl(key) {
  const rel = String(key || '').replace(/^\/+/, '')
  return rel ? `${mediaBaseUrl()}/${rel}` : ''
}

export function assetsRepoRoot() {
  const root = process.env.ASSETS_REPO_ROOT
  return typeof root === 'string' && root.trim() ? root.trim() : ''
}

function originalsRoot() {
  const root = assetsRepoRoot()
  return root ? path.join(root, 'assets', 'originals') : ''
}

function generatedRoot() {
  const root = assetsRepoRoot()
  return root ? path.join(root, 'assets', 'generated') : ''
}

export function assetsRepoAvailable() {
  const dir = originalsRoot()
  return Boolean(dir && existsSync(dir))
}

export function normalizeDir(directory) {
  return String(directory || '')
    .replace(/\\/g, '/')
    .replace(/^\/+|\/+$/g, '')
}

function dirnameOf(key) {
  const i = key.lastIndexOf('/')
  return i === -1 ? '' : key.slice(0, i)
}

function basenameOf(key) {
  const i = key.lastIndexOf('/')
  return i === -1 ? key : key.slice(i + 1)
}

function extOf(name) {
  const m = String(name || '').toLowerCase().match(/\.([a-z0-9]+)$/)
  return m ? m[1] : ''
}

function stemOf(filename) {
  return String(filename || '')
    .replace(/\.(thumb|poster)\.webp$/i, '')
    .replace(/\.[^.]+$/, '')
}

function isDerivative(key) {
  return /\.(thumb|poster)\.webp$/i.test(key)
}

function safeRelKey(rel) {
  const n = normalizeDir(rel)
  if (!n) throw new Error('Missing media path')
  const parts = n.split('/')
  if (parts.some((part) => !part || part === '.' || part === '..')) {
    throw new Error('Invalid media path')
  }
  if (/[<>:"|?*\u0000-\u001f]/.test(n)) throw new Error('Invalid media path')
  return n
}

function mimeFor(name) {
  return MIME[extOf(name)] || 'application/octet-stream'
}

async function loadManifestAssets() {
  if (manifestCache && Date.now() - manifestCache.at < CACHE_MS) return manifestCache.assets
  const res = await fetch(`${mediaBaseUrl()}/manifest.json`)
  if (!res.ok) {
    throw new Error(`Could not load media catalog (${res.status})`)
  }
  const data = await res.json()
  const assets = Array.isArray(data?.assets) ? data.assets : []
  manifestCache = {at: Date.now(), assets}
  return assets
}

function walkFiles(absDir, prefix, out) {
  if (!absDir || !existsSync(absDir)) return
  for (const entry of readdirSync(absDir, {withFileTypes: true})) {
    if (entry.name.startsWith('.') || entry.name === 'README.md') continue
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name
    const next = path.join(absDir, entry.name)
    if (entry.isDirectory()) walkFiles(next, rel, out)
    else out.push(rel.replace(/\\/g, '/'))
  }
}

function toDir(directory, name) {
  return {
    type: 'dir',
    id: directory ? `${directory}/${name}` : name,
    directory,
    filename: name,
  }
}

function toCdnFile(asset) {
  const key = typeof asset.web === 'string' ? asset.web.trim() : ''
  if (!key || isDerivative(key)) return null
  const preview = asset.thumb || asset.poster || key
  const thumb = cdnUrl(preview)
  return {
    type: 'file',
    id: key,
    directory: dirnameOf(key),
    filename: basenameOf(key),
    src: cdnUrl(key),
    thumbnails: {
      '75x75': thumb,
      '400x400': thumb,
      '1000x1000': cdnUrl(key),
    },
  }
}

function localFileUrl(rel) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || '/portfolio'
  return `${base}/api/tina-media?file=${encodeURIComponent(rel)}`
}

function toLocalFile(rel) {
  const previewRel = rel.replace(/\.(jpe?g|png|gif)$/i, '.thumb.webp')
  const genThumb = generatedRoot() ? path.join(generatedRoot(), previewRel) : ''
  const thumbSrc =
    genThumb && existsSync(genThumb) ? localFileUrl(previewRel.replace(/\\/g, '/')) : localFileUrl(rel)
  return {
    type: 'file',
    id: rel,
    directory: dirnameOf(rel),
    filename: basenameOf(rel),
    src: localFileUrl(rel),
    thumbnails: {
      '75x75': thumbSrc,
      '400x400': thumbSrc,
      '1000x1000': localFileUrl(rel),
    },
  }
}

function publishedStems(files) {
  const stems = new Set()
  for (const file of files) {
    stems.add(`${file.directory}::${stemOf(file.filename)}`)
  }
  return stems
}

export async function listMedia(options = {}) {
  const directory = normalizeDir(options.directory)
  const search = String(options.search || '')
    .trim()
    .toLowerCase()
  const limit = Math.max(1, Number(options.limit) || 50)
  const offset = Math.max(0, Number(options.offset) || 0)
  const filesOnly = Boolean(options.filesOnly)

  const cdnFiles = (await loadManifestAssets()).map(toCdnFile).filter(Boolean)
  const stems = publishedStems(cdnFiles)

  const localKeys = []
  walkFiles(originalsRoot(), '', localKeys)
  const localFiles = localKeys
    .filter((rel) => !isDerivative(rel) && ALLOWED_EXT.has(extOf(rel)))
    .filter((rel) => !stems.has(`${dirnameOf(rel)}::${stemOf(basenameOf(rel))}`))
    .map(toLocalFile)

  const files = [...cdnFiles, ...localFiles]
  const byId = new Map()
  for (const file of files) byId.set(file.id, file)
  const uniqueFiles = [...byId.values()]

  let items = []
  if (search) {
    items = uniqueFiles.filter(
      (file) =>
        file.filename.toLowerCase().includes(search) || file.id.toLowerCase().includes(search),
    )
  } else {
    const childDirs = new Set()
    for (const file of uniqueFiles) {
      const parent = file.directory
      if (parent === directory) {
        items.push(file)
        continue
      }
      if (filesOnly || !parent.startsWith(directory ? `${directory}/` : '')) continue
      const rest = directory ? parent.slice(directory.length + 1) : parent
      const child = rest.split('/')[0]
      if (child) childDirs.add(child)
    }
    if (!filesOnly) {
      items = [...[...childDirs].sort().map((name) => toDir(directory, name)), ...items]
    }
  }

  items.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'dir' ? -1 : 1
    return a.filename.localeCompare(b.filename)
  })

  const slice = items.slice(offset, offset + limit)
  return {
    items: slice,
    nextOffset: offset + limit < items.length ? offset + limit : undefined,
  }
}

export function saveOriginal({directory, filename, buffer}) {
  const root = originalsRoot()
  if (!root || !existsSync(root)) {
    throw new Error(
      'Assets repo is not mounted. Add ASSETS_REPO_ROOT (docker: /assets) so uploads can write to assets/originals.',
    )
  }
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) throw new Error('Empty upload')
  if (buffer.length > MAX_BYTES) throw new Error('File is larger than 100MB')

  const dir = normalizeDir(directory)
  const name = basenameOf(safeRelKey(filename))
  const ext = extOf(name)
  if (!ALLOWED_EXT.has(ext)) throw new Error(`Unsupported file type: .${ext || '?'}`)

  const rel = safeRelKey(dir ? `${dir}/${name}` : name)
  const abs = path.join(root, rel)
  mkdirSync(path.dirname(abs), {recursive: true})
  writeFileSync(abs, buffer)
  manifestCache = null
  return toLocalFile(rel)
}

export function deleteOriginal({directory, filename}) {
  const root = originalsRoot()
  if (!root || !existsSync(root)) {
    throw new Error('Assets repo is not mounted; cannot delete originals.')
  }
  const dir = normalizeDir(directory)
  const name = basenameOf(safeRelKey(filename))
  const rel = safeRelKey(dir ? `${dir}/${name}` : name)
  const abs = path.join(root, rel)
  if (!existsSync(abs)) {
    throw new Error(
      'That file is not in assets/originals (published CDN files are removed in the assets repo, then re-optimized).',
    )
  }
  unlinkSync(abs)
  manifestCache = null
}

export function readMediaFile(relKey) {
  const rel = safeRelKey(relKey)
  const generated = generatedRoot()
  const originals = originalsRoot()
  const candidates = []
  if (generated) candidates.push(path.join(generated, rel))
  if (originals) candidates.push(path.join(originals, rel))
  for (const abs of candidates) {
    if (existsSync(abs)) {
      return {buffer: readFileSync(abs), contentType: mimeFor(rel)}
    }
  }
  return null
}
