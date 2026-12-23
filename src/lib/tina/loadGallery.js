import galleryConfig from '../../../content/config/gallery-settings.json'
import {inferMediaTypeFromSrc} from '../inferMediaType'
import {normalizeGalleryNotesParagraphs} from '../gallery/filters'
import {normalizeGalleryItemLink} from '../gallery/links'
import {getMediaBaseUrl, resolveMediaUrl} from '../mediaUrl'
import {stripUndefined} from '../stripUndefined'

const mediaBaseUrl = getMediaBaseUrl(galleryConfig.mediaBaseUrl)

function slugFromDoc(doc) {
  const filename = doc?._sys?.filename
  if (filename) return String(filename).replace(/\.(ya?ml)$/i, '')
  const rel = doc?._sys?.relativePath
  if (rel) return String(rel).replace(/\.(ya?ml)$/i, '')
  return ''
}

/** Map a Tina gallery YAML document onto the shape `loadGallery()` produces. */
export function galleryItemFromTinaDoc(doc) {
  if (!doc) return null
  const id = slugFromDoc(doc)
  if (!id) return null

  const srcRaw = typeof doc.src === 'string' ? doc.src.trim() : ''
  const typeRaw = doc.type === 'video' || doc.type === 'carousel' ? doc.type : 'image'
  const categories = (Array.isArray(doc.categories) ? doc.categories : [])
    .map((c) => (typeof c === 'string' ? c.trim() : ''))
    .filter(Boolean)

  const item = {
    id,
    slug: id,
    source: 'tina',
    type: typeRaw,
    src: resolveMediaUrl(srcRaw, mediaBaseUrl),
    title: doc.title || id,
    categories,
  }

  if (doc.subtitle) item.subtitle = doc.subtitle
  if (doc.created) item.created = String(doc.created).trim()
  if (doc.polished) item.polished = String(doc.polished).trim()
  if (doc.series) item.series = String(doc.series).trim()
  if (doc.hidden) item.hidden = true
  if (Array.isArray(doc.tags)) {
    const tags = doc.tags.map((t) => (typeof t === 'string' ? t.trim() : '')).filter(Boolean)
    if (tags.length) item.tags = tags
  }

  const link = normalizeGalleryItemLink(doc.link)
  if (link) item.link = link

  const notes = normalizeGalleryNotesParagraphs(doc.notes)
  if (notes.length) item.notes = notes

  if (typeRaw === 'carousel' && Array.isArray(doc.slides) && doc.slides.length) {
    item.slides = doc.slides
      .filter((slide) => slide?.src)
      .map((slide) => {
        const src = resolveMediaUrl(slide.src, mediaBaseUrl)
        const type = inferMediaTypeFromSrc(
          src,
          slide.type === 'video' ? 'video' : 'image',
        )
        const out = {type, src}
        if (slide.alt) out.alt = slide.alt
        return out
      })
    if (!item.src && item.slides[0]) item.src = item.slides[0].src
  } else if (item.src) {
    item.type = inferMediaTypeFromSrc(item.src, typeRaw === 'video' ? 'video' : 'image')
  }

  return item
}

export async function loadTinaGalleryPayload(slug) {
  const name = String(slug || '').replace(/^\/+|\/+$/g, '')
  if (!name) return null
  try {
    const {client} = await import('../../../tina/__generated__/client')
    if (typeof client?.queries?.gallery !== 'function') return null
    const relativePath = name.endsWith('.yaml') || name.endsWith('.yml')
      ? name
      : `${name}.yaml`
    const result = await client.queries.gallery({relativePath})
    if (!result?.data?.gallery) return null
    return stripUndefined({
      query: result.query,
      variables: result.variables,
      data: result.data,
    })
  } catch (err) {
    console.warn('[tina] loadTinaGalleryPayload:', err?.message || err)
    return null
  }
}
