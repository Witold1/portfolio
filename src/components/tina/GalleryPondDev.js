'use client'

import TinaPageLive from './TinaPageLive'
import TinaGalleryLightbox from './TinaGalleryLightbox'
import {safeTinaField} from '../../lib/tina/safeField'
import {GalleryPondView} from '../gallery/GalleryPond'

/** Local-dev gallery: same pond, with Tina live fields and the editor lightbox. */
export default function GalleryPondDev(props) {
  const tinaPage = props.tinaPage
  if (tinaPage?.query && tinaPage?.data) {
    return (
      <TinaPageLive
        query={tinaPage.query}
        variables={tinaPage.variables}
        data={tinaPage.data}
        collection="galleryIndex"
      >
        {(indexDoc) => (
          <GalleryPondView
            {...props}
            indexDoc={indexDoc}
            headingTinaField={safeTinaField(indexDoc, 'heading')}
            Lightbox={TinaGalleryLightbox}
          />
        )}
      </TinaPageLive>
    )
  }
  return <GalleryPondView {...props} indexDoc={null} Lightbox={TinaGalleryLightbox} />
}
