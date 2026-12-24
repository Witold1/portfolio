import type {Media, MediaList, MediaListOptions} from 'tinacms'

const DEFAULT_MEDIA_BASE = 'https://witold1.github.io/witold1-blog-assets'
const CACHE_MS = 60_000

type ManifestAsset = {
  web?: string
  thumb?: string
  poster?: string
}

let manifestCache: {at: number; files: Media[]} | null = null

function mediaBaseUrl() {
  const fromEnv =
    (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_MEDIA_BASE_URL) || ''
  return String(fromEnv || DEFAULT_MEDIA_BASE).replace(/\/+$/, '')
}

function cdnUrl(key: string) {
  const rel = String(key || '').replace(/^\/+/, '')
  return rel ? `${mediaBaseUrl()}/${rel}` : ''
}

function dirnameOf(key: string) {
  const i = key.lastIndexOf('/')
  return i === -1 ? '' : key.slice(0, i)
}

function basenameOf(key: string) {
  const i = key.lastIndexOf('/')
  return i === -1 ? key : key.slice(i + 1)
}

function isDerivative(key: string) {
  return /\.(thumb|poster)\.webp$/i.test(key)
}

function toDir(directory: string, name: string): Media {
  return {
    type: 'dir',
    id: directory ? `${directory}/${name}` : name,
    directory,
    filename: name,
  }
}

function toCdnFile(asset: ManifestAsset): Media | null {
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

async function loadCdnFiles(): Promise<Media[]> {
  if (manifestCache && Date.now() - manifestCache.at < CACHE_MS) return manifestCache.files
  const res = await fetch(`${mediaBaseUrl()}/manifest.json`)
  if (!res.ok) throw new Error(`Could not load media catalog (${res.status})`)
  const data = await res.json()
  const assets = Array.isArray(data?.assets) ? data.assets : []
  const files = assets.map(toCdnFile).filter(Boolean) as Media[]
  manifestCache = {at: Date.now(), files}
  return files
}

export async function listCdnMedia(options: MediaListOptions = {}): Promise<MediaList> {
  const directory = String(options.directory || '')
    .replace(/\\/g, '/')
    .replace(/^\/+|\/+$/g, '')
  const search = String(options.search || '')
    .trim()
    .toLowerCase()
  const limit = Math.max(1, Number(options.limit) || 50)
  const offset = Math.max(0, Number(options.offset) || 0)
  const filesOnly = Boolean(options.filesOnly)
  const uniqueFiles = await loadCdnFiles()

  let items: Media[] = []
  if (search) {
    items = uniqueFiles.filter(
      (file) =>
        file.filename.toLowerCase().includes(search) || file.id.toLowerCase().includes(search),
    )
  } else {
    const childDirs = new Set<string>()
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
