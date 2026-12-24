/**
 * Server entry points for visual editing.
 * Local `next dev` loads these against the filesystem GraphQL server.
 * A credentialed Cloud static build loads the same clients against Tina Cloud.
 * Uncredentialed production builds replace this module with `devServer.prod.js`.
 */

import {tinaVisualEditingEnabled} from './visualEnabled'

function localTinaApi() {
  return process.env.NODE_ENV === 'development' || process.env.TINA_PUBLIC_IS_LOCAL === 'true'
}

export async function devHomeElement({mosaicCatalog, fallbackTiles}) {
  if (!tinaVisualEditingEnabled()) return null
  const {loadTinaPage} = await import('./loadPage')
  const {default: TinaHomeClient} = await import('../../components/tina/TinaHomeClient')
  const tina = await loadTinaPage('home')
  if (!tina?.query || !tina?.data) return null
  return (
    <TinaHomeClient
      query={tina.query}
      variables={tina.variables}
      data={tina.data}
      mosaicCatalog={mosaicCatalog}
      fallbackTiles={fallbackTiles}
    />
  )
}

export async function devBlogIndexElement({posts, indexDoc}) {
  if (!tinaVisualEditingEnabled()) return null
  const {loadTinaPage} = await import('./loadPage')
  const {default: BlogIndexDev} = await import('../../components/tina/BlogIndexDev')
  const tina = (await loadTinaPage('blogIndex')) || null
  return <BlogIndexDev posts={posts} tina={tina} indexDoc={indexDoc} />
}

export async function devProjectIndexElement({projects, indexDoc}) {
  if (!tinaVisualEditingEnabled()) return null
  const {loadTinaPage} = await import('./loadPage')
  const {default: ProjectIndexDev} = await import('../../components/tina/ProjectIndexDev')
  const tina = (await loadTinaPage('projectIndex')) || null
  return <ProjectIndexDev projects={projects} tina={tina} indexDoc={indexDoc} />
}

export async function devGalleryElement(props) {
  if (!tinaVisualEditingEnabled()) return null
  const {loadTinaPage} = await import('./loadPage')
  const {loadAllTinaGalleryPayloads} = await import('./loadGalleryPayloads')
  const {default: GalleryPondDev} = await import('../../components/tina/GalleryPondDev')
  const tinaPage = (await loadTinaPage('galleryIndex')) || null
  const tinaPayloads = localTinaApi() ? null : await loadAllTinaGalleryPayloads()
  return <GalleryPondDev {...props} tinaPage={tinaPage} tinaPayloads={tinaPayloads} />
}

export async function devGalleryItemElement(props) {
  if (!tinaVisualEditingEnabled()) return null
  const {loadTinaPage} = await import('./loadPage')
  const {loadTinaGalleryPayload} = await import('./loadGallery')
  const {loadAllTinaGalleryPayloads} = await import('./loadGalleryPayloads')
  const {default: GalleryPondDev} = await import('../../components/tina/GalleryPondDev')
  const tinaPage = (await loadTinaPage('galleryIndex')) || null
  const slug = props.focusItemId
  const tinaPayloads = localTinaApi()
    ? slug
      ? {[slug]: await loadTinaGalleryPayload(slug)}
      : {}
    : await loadAllTinaGalleryPayloads()
  return (
    <GalleryPondDev
      {...props}
      tinaPage={tinaPage}
      tinaPayloads={tinaPayloads}
    />
  )
}

export async function devAboutElement() {
  if (!tinaVisualEditingEnabled()) return null
  const {loadTinaPage} = await import('./loadPage')
  const {default: TinaAboutClient} = await import('../../components/tina/TinaAboutClient')
  const tina = await loadTinaPage('about')
  if (!tina?.query || !tina?.data) return null
  return <TinaAboutClient query={tina.query} variables={tina.variables} data={tina.data} />
}

export async function devArticleElement({
  collection,
  slug,
  pathPrefix,
  sectionHref,
  sectionLabel,
  shareLead,
  shareFallback,
  showTags = false,
  tocItems,
  parentLink,
  children,
}) {
  if (!tinaVisualEditingEnabled()) return null
  const {loadTinaArticle} = await import('./loadArticle')
  const {default: TinaArticleClient} = await import('../../components/tina/TinaArticleClient')
  const tina = await loadTinaArticle(collection, slug)
  if (!tina?.entry) return null
  return (
    <TinaArticleClient
      query={tina.query}
      variables={tina.variables}
      data={tina.data}
      collection={collection}
      slug={slug}
      pathPrefix={pathPrefix}
      sectionHref={sectionHref}
      sectionLabel={sectionLabel}
      shareLead={shareLead}
      shareFallback={shareFallback}
      showTags={showTags}
      tocItems={tocItems}
      parentLink={parentLink}
    >
      {children}
    </TinaArticleClient>
  )
}
