/**
 * Server entry points for the local editor.
 * Production `next build` inlines NODE_ENV and drops these imports, so the
 * generated GraphQL client is not part of the static export.
 */

export async function devHomeElement({mosaicCatalog, fallbackTiles}) {
  if (process.env.NODE_ENV !== 'development') return null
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
  if (process.env.NODE_ENV !== 'development') return null
  const {loadTinaPage} = await import('./loadPage')
  const {default: BlogIndexDev} = await import('../../components/tina/BlogIndexDev')
  const tina = (await loadTinaPage('blogIndex')) || null
  return <BlogIndexDev posts={posts} tina={tina} indexDoc={indexDoc} />
}

export async function devProjectIndexElement({projects, indexDoc}) {
  if (process.env.NODE_ENV !== 'development') return null
  const {loadTinaPage} = await import('./loadPage')
  const {default: ProjectIndexDev} = await import('../../components/tina/ProjectIndexDev')
  const tina = (await loadTinaPage('projectIndex')) || null
  return <ProjectIndexDev projects={projects} tina={tina} indexDoc={indexDoc} />
}

export async function devGalleryElement(props) {
  if (process.env.NODE_ENV !== 'development') return null
  const {loadTinaPage} = await import('./loadPage')
  const {default: GalleryPondDev} = await import('../../components/tina/GalleryPondDev')
  const tinaPage = (await loadTinaPage('galleryIndex')) || null
  return <GalleryPondDev {...props} tinaPage={tinaPage} />
}

export async function devGalleryItemElement(props) {
  if (process.env.NODE_ENV !== 'development') return null
  const {loadTinaPage} = await import('./loadPage')
  const {loadTinaGalleryPayload} = await import('./loadGallery')
  const {default: GalleryPondDev} = await import('../../components/tina/GalleryPondDev')
  const tinaPage = (await loadTinaPage('galleryIndex')) || null
  const slug = props.focusItemId
  const tinaPayload = slug ? await loadTinaGalleryPayload(slug) : null
  return (
    <GalleryPondDev
      {...props}
      tinaPage={tinaPage}
      tinaPayloads={tinaPayload && slug ? {[slug]: tinaPayload} : {}}
    />
  )
}

export async function devAboutElement() {
  if (process.env.NODE_ENV !== 'development') return null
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
  if (process.env.NODE_ENV !== 'development') return null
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
