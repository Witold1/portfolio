import {loadPageYaml} from '../content/pageYaml'
import {loadGallery} from './server'

/** Gallery pond props for the App Router pages. */
export function loadGalleryPageData() {
  try {
    const {items, categories} = loadGallery()
    return {
      galleryData: items,
      galleryCategories: categories,
      galleryLoadError: null,
      indexDoc: loadPageYaml('gallery.yaml'),
    }
  } catch (err) {
    console.error('loadGalleryPageData:', err)
    return {
      galleryData: [],
      galleryCategories: [],
      galleryLoadError: err?.message || 'Could not load gallery data',
      indexDoc: null,
    }
  }
}
