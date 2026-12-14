import {notFound} from 'next/navigation'
import GalleryPond from '../../../../../components/gallery/GalleryPond'
import {loadGalleryPageData} from '../../../../../lib/gallery/pageData'
import {galleryNotesToMetaString} from '../../../../../lib/gallery/filters'
import {absolutePageUrl, SITE_ORGANIZATION} from '../../../../../lib/site'
import {devGalleryItemElement} from '../../../../../lib/tina/devServer'

export function generateStaticParams() {
  const {galleryData} = loadGalleryPageData()
  return galleryData.map((item) => ({slug: String(item.id)}))
}

export async function generateMetadata({params}) {
  const {slug} = await params
  const {galleryData} = loadGalleryPageData()
  const item = galleryData.find((entry) => String(entry.id) === String(slug))
  if (!item) return {}
  const title = item.title || `Gallery Item ${item.id}`
  const description = galleryNotesToMetaString(item.notes)
  const pathname = `/gallery/item/${slug}/`
  return {
    title,
    description,
    alternates: {canonical: absolutePageUrl(pathname)},
    openGraph: {
      type: 'website',
      siteName: SITE_ORGANIZATION,
      title,
      description,
      url: absolutePageUrl(pathname),
      ...(item.src ? {images: [item.src]} : {}),
    },
  }
}

export default async function GalleryItemPage({params}) {
  const {slug} = await params
  const data = loadGalleryPageData()
  const known = data.galleryData.some((entry) => String(entry.id) === String(slug))
  if (!known && !data.galleryLoadError) notFound()
  const props = {...data, focusItemId: slug}
  const live = await devGalleryItemElement(props)
  if (live) return live
  return <GalleryPond {...props} />
}
