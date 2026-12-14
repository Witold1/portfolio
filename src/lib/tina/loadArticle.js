import galleryConfig from '../../../content/config/gallery-settings.json'
import {getMediaBaseUrl, resolveMediaUrl} from '../mediaUrl'

const mediaBaseUrl = getMediaBaseUrl(galleryConfig.mediaBaseUrl)

/** True when Tina could not parse the MDX body into an AST. */
export function tinaBodyIsInvalid(body) {
  const kids = body?.children
  return (
    Array.isArray(kids) &&
    kids.length === 1 &&
    kids[0]?.type === 'invalid_markdown'
  )
}

export function resolveTinaCoverImage(coverImage) {
  if (typeof coverImage !== 'string' || !coverImage.trim()) return undefined
  return resolveMediaUrl(coverImage.trim(), mediaBaseUrl)
}

/** Map a Tina blog/project document to the chrome shape MdxDetailPage expects. */
export function entryFromTinaDoc(doc, slug) {
  if (!doc) return null
  const coverImage = resolveTinaCoverImage(doc.coverImage)
  return {
    slug,
    title: doc.title || slug,
    subtitle: doc.subtitle || '',
    excerpt: doc.excerpt || '',
    created: doc.created || '',
    polished: doc.polished || '',
    edited: doc.edited || '',
    version: doc.version || '',
    wip: Boolean(doc.wip),
    hidden: Boolean(doc.hidden),
    major: Boolean(doc.major),
    tags: Array.isArray(doc.tags) ? doc.tags.filter(Boolean) : [],
    coverImage,
    demoUrl: doc.demoUrl || '',
    kind: doc.kind || '',
    creators: Array.isArray(doc.creators) ? doc.creators : [],
  }
}

/**
 * Load one article through the local Tina GraphQL client.
 * @param {'blog' | 'project'} collection
 * @param {string} slug slash path without extension
 */
export async function loadTinaArticle(collection, slug) {
  const relativePath = `${String(slug || '').replace(/^\/+|\/+$/g, '')}.mdx`
  if (!relativePath || relativePath === '.mdx') return null

  try {
    const {client} = await import('../../../tina/__generated__/client')
    const result =
      collection === 'project'
        ? await client.queries.project({relativePath})
        : await client.queries.blog({relativePath})

    const doc = collection === 'project' ? result?.data?.project : result?.data?.blog
    if (!doc) return null

    return {
      query: result.query,
      variables: result.variables,
      data: result.data,
      collection,
      slug,
      entry: entryFromTinaDoc(doc, slug),
      bodyInvalid: tinaBodyIsInvalid(doc.body),
    }
  } catch (err) {
    console.warn(`[tina] loadTinaArticle ${collection}/${slug}:`, err?.message || err)
    return null
  }
}
