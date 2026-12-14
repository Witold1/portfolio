import {getContentBySlug, getSlugs} from './index'
import {extractTocFromMdx} from './toc'
import {warnIfCitationAuthorMissing} from './citation'
import {resolveParentLink} from './parent'
import {stripUndefined} from '../stripUndefined'

/** Collect catch-all slug segments for an MDX collection. */
export function mdxSlugParams(collection) {
  return getSlugs(collection).map((filePath) => ({
    slug: filePath.replace(/\.mdx$/, '').split('/'),
  }))
}

/**
 * Load MDX entry metadata for App Router detail pages.
 * Body is rendered via `MdxRscBody` from the raw `content` string.
 */
export function loadMdxDetailProps({collection, slug, citeMeta, citationLabel}) {
  const normalizedSlug = Array.isArray(slug) ? slug.join('/') : slug
  try {
    const entry = getContentBySlug(collection, normalizedSlug)
    warnIfCitationAuthorMissing(entry, citationLabel)
    const citePageMeta = citeMeta(entry)
    const parentLink = resolveParentLink(entry.parent)
    const tocItems = extractTocFromMdx(entry.content)
    return stripUndefined({
      entry,
      tocItems,
      citePageMeta,
      parentLink,
    })
  } catch (err) {
    if (err?.code === 'ENOENT') return null
    throw err
  }
}
