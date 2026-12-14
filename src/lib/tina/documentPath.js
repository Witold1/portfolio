const COLLECTION_DIR = {
  blog: 'content/blogposts',
  project: 'content/projects',
  gallery: 'content/gallery/items',
  home: 'content/pages',
  about: 'content/pages',
  blogIndex: 'content/pages',
  projectIndex: 'content/pages',
  galleryIndex: 'content/pages',
}

/** Document path Tina uses as the form id, so the sidebar follows the preview. */
export function tinaSelectForm(collection, variables) {
  const dir = COLLECTION_DIR[collection]
  const rel = variables?.relativePath
  if (!dir || !rel) return undefined
  const path = `${dir}/${String(rel).replace(/^\/+/, '')}`
  return () => path
}
