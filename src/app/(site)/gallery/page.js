import GalleryPond from '../../../components/gallery/GalleryPond'
import {indexMetadata} from '../../../lib/content/indexMeta'
import {loadGalleryPageData} from '../../../lib/gallery/pageData'
import {GALLERY_INDEX_COPY} from '../../../lib/siteCopy'
import {devGalleryElement} from '../../../lib/tina/devServer'

export const metadata = indexMetadata(GALLERY_INDEX_COPY, 'gallery.yaml', '/gallery/')

export default async function GalleryPage() {
  const data = loadGalleryPageData()
  const live = await devGalleryElement(data)
  if (live) return live
  return <GalleryPond {...data} />
}
