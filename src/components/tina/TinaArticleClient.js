'use client'

import {useTina} from 'tinacms/dist/react'
import {safeTinaField} from '../../lib/tina/safeField'
import {tinaSelectForm} from '../../lib/tina/documentPath'
import MdxDetailPage from '../content/MdxDetailPage'
import {
  entryFromTinaDoc,
  resolveTinaCoverImage,
} from '../../lib/tina/loadArticle'
import {citeMetaForBlogPost, citeMetaForProject} from '../../lib/content/citation'

function articleTinaFields(doc) {
  if (!doc) return null
  return {
    title: safeTinaField(doc, 'title'),
    subtitle: safeTinaField(doc, 'subtitle'),
    created: safeTinaField(doc, 'created'),
    polished: safeTinaField(doc, 'polished'),
    edited: safeTinaField(doc, 'edited'),
    version: safeTinaField(doc, 'version'),
    tags: safeTinaField(doc, 'tags'),
  }
}

/**
 * Visual-editing client page. Chrome fields stay live; the body is the site MDX
 * so Tina's rich-text overlay does not replace the article.
 */
export default function TinaArticleClient({
  query,
  variables,
  data,
  collection,
  slug,
  pathPrefix,
  sectionHref,
  sectionLabel,
  shareLead,
  shareFallback,
  showTags = false,
  tocItems = [],
  parentLink = null,
  children = null,
}) {
  const selectForm = tinaSelectForm(collection, variables)
  const {data: live} = useTina({
    query,
    variables,
    data,
    ...(selectForm ? {experimental___selectFormByFormId: selectForm} : {}),
  })
  const doc = collection === 'project' ? live?.project : live?.blog
  const entry = entryFromTinaDoc(doc, slug) || {slug, title: slug}
  if (doc?.coverImage) {
    entry.coverImage = resolveTinaCoverImage(doc.coverImage)
  }

  const citePageMeta =
    collection === 'project' ? citeMetaForProject(entry) : citeMetaForBlogPost(entry)

  return (
    <MdxDetailPage
      entry={entry}
      tocItems={tocItems}
      citePageMeta={citePageMeta}
      parentLink={parentLink}
      pathPrefix={pathPrefix}
      sectionHref={sectionHref}
      sectionLabel={sectionLabel}
      shareLead={shareLead}
      shareFallback={shareFallback}
      showTags={showTags}
      tinaFields={articleTinaFields(doc)}
    >
      {children}
    </MdxDetailPage>
  )
}
