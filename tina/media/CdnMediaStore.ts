import type {Media, MediaList, MediaListOptions, MediaStore, MediaUploadOptions} from 'tinacms'
import {listCdnMedia} from './cdnCatalog'

function mediaApi() {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const base =
    (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_BASE_PATH) || '/portfolio'
  return `${origin}${base.replace(/\/$/, '')}/api/tina-media/`
}

function localMediaApiAvailable() {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname
  return host === 'localhost' || host === '127.0.0.1'
}

function qs(params: Record<string, string | number | boolean | undefined>) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue
    search.set(key, String(value))
  }
  const out = search.toString()
  return out ? `?${out}` : ''
}

async function readError(res: Response) {
  try {
    const data = await res.json()
    if (data?.message) return String(data.message)
  } catch {
    /* ignore */
  }
  return `Media API ${res.status}`
}

function cloudWriteBlocked() {
  throw new Error(
    'Cloud Media Manager can browse published files. Upload drafts from local Tina, then publish the assets repo.',
  )
}

export class CdnMediaStore implements MediaStore {
  accept = 'image/*,video/*,.svg,.webp,.jpg,.jpeg,.png,.gif,.mp4,.webm'
  searchable = true

  parse(media: Media) {
    return media.id
  }

  async list(options: MediaListOptions = {}): Promise<MediaList> {
    if (!localMediaApiAvailable()) return listCdnMedia(options)
    const res = await fetch(
      `${mediaApi()}${qs({
        directory: options.directory,
        limit: options.limit,
        offset: options.offset,
        search: options.search,
        filesOnly: options.filesOnly ? '1' : undefined,
      })}`,
    )
    if (!res.ok) throw new Error(await readError(res))
    return res.json()
  }

  async persist(files: MediaUploadOptions[]): Promise<Media[]> {
    if (!localMediaApiAvailable()) cloudWriteBlocked()
    const saved: Media[] = []
    for (const item of files) {
      const filename = item.file?.name
      if (!filename) throw new Error('Upload is missing a filename')
      const res = await fetch(
        `${mediaApi()}${qs({directory: item.directory, filename})}`,
        {
          method: 'POST',
          headers: {
            'content-type': item.file.type || 'application/octet-stream',
            'x-filename': filename,
          },
          body: item.file,
        },
      )
      if (!res.ok) throw new Error(await readError(res))
      const data = await res.json()
      if (data?.media) saved.push(data.media)
    }
    return saved
  }

  async delete(media: Media): Promise<void> {
    if (!localMediaApiAvailable()) cloudWriteBlocked()
    const res = await fetch(
      `${mediaApi()}${qs({directory: media.directory, filename: media.filename})}`,
      {method: 'DELETE'},
    )
    if (!res.ok) throw new Error(await readError(res))
  }
}

export default CdnMediaStore
