import mosaicConfig from '../../../content/config/home-mosaic.json'
import {filterVisibleContent} from './hidden'
import {loadGallery} from '../gallery/server'
import {cdnPreviewUrl} from '../mediaUrl'
import {pickMosaicTiles} from './homeMosaic'

function normalizeTile(item) {
  if (!item?.src) return null
  const type = item.type || 'image'
  const previewSrc =
    type === 'carousel' && item.slides?.[0]?.src
      ? cdnPreviewUrl(item.slides[0].src, item.slides[0].type)
      : cdnPreviewUrl(item.src, type)
  if (!previewSrc && !item.src) return null
  return {
    id: String(item.id),
    title: (typeof item.title === 'string' && item.title.trim()) || `Visualization ${item.id}`,
    src: previewSrc || item.src,
  }
}

/**
 * Curated mosaic tiles for the home banner.
 * Falls back to newest gallery items when config IDs are missing.
 */
export function getHomeDraftData(mosaicItemIds) {
  let galleryAll = []
  try {
    galleryAll = filterVisibleContent(loadGallery().items)
  } catch (err) {
    console.error('getHomeDraftData loadGallery:', err)
  }

  const usable = galleryAll.filter((g) => g?.src && !String(g.id).startsWith('demo-'))
  const mosaicCatalog = usable.map(normalizeTile).filter(Boolean)
  const ids =
    Array.isArray(mosaicItemIds) && mosaicItemIds.length
      ? mosaicItemIds
      : mosaicConfig.mosaicItemIds

  return {
    mosaicTiles: pickMosaicTiles(mosaicCatalog, ids),
    mosaicCatalog,
  }
}
