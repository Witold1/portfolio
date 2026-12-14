import {stripUndefined} from '../stripUndefined'

const PAGE_DOCS = {
  home: {query: 'home', file: 'home.yaml'},
  about: {query: 'about', file: 'about.yaml'},
  blogIndex: {query: 'blogIndex', file: 'blog.yaml'},
  projectIndex: {query: 'projectIndex', file: 'projects.yaml'},
  galleryIndex: {query: 'galleryIndex', file: 'gallery.yaml'},
}

/**
 * Load a singleton page YAML document through the local Tina GraphQL client.
 * @param {keyof typeof PAGE_DOCS} collection
 */
export async function loadTinaPage(collection) {
  const spec = PAGE_DOCS[collection] || PAGE_DOCS.home
  const {query: name, file} = spec
  try {
    const {client} = await import('../../../tina/__generated__/client')
    const queryFn = client?.queries?.[name]
    if (typeof queryFn !== 'function') return null
    const result = await queryFn({relativePath: file})
    const doc = result?.data?.[name]
    if (!doc) return null
    return stripUndefined({
      query: result.query,
      variables: result.variables,
      data: result.data,
    })
  } catch (err) {
    console.warn(`[tina] loadTinaPage ${name}:`, err?.message || err)
    return null
  }
}
