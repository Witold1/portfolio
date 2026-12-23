'use client'

import {useEffect, useState} from 'react'
import {useTina, tinaField} from 'tinacms/dist/react'
import GalleryLightbox from '../gallery/GalleryLightbox'
import {galleryItemFromTinaDoc} from '../../lib/tina/loadGallery'
import {tinaSelectForm} from '../../lib/tina/documentPath'

function isTinaPreviewFrame() {
  if (typeof window === 'undefined') return false
  try {
    if (window.self === window.top) return false
    const topLoc = window.top?.location
    const path = String(topLoc?.pathname || '')
    const href = String(topLoc?.href || '')
    return /\/admin(?:\/|$)/.test(path) || /\/admin\/index\.html/i.test(href)
  } catch {
    return window.self !== window.top
  }
}

function TinaLightboxLive({query, variables, data, isOpen, onClose, fallbackItem}) {
  const selectForm = tinaSelectForm('gallery', variables)
  const {data: live} = useTina({
    query,
    variables,
    data,
    ...(selectForm ? {experimental___selectFormByFormId: selectForm} : {}),
  })
  const liveItem = galleryItemFromTinaDoc(live?.gallery) || fallbackItem
  const doc = live?.gallery
  return (
    <GalleryLightbox
      isOpen={isOpen}
      onClose={onClose}
      item={liveItem}
      tinaFields={
        doc
          ? {
              doc: tinaField(doc),
              media: tinaField(doc, liveItem?.type === 'carousel' ? 'slides' : 'src'),
              title: tinaField(doc, 'title'),
              subtitle: tinaField(doc, 'subtitle'),
              created: tinaField(doc, 'created'),
              polished: tinaField(doc, 'polished'),
              notes: tinaField(doc, 'notes'),
            }
          : null
      }
    />
  )
}

/** Registers the open gallery YAML document with Tina while the lightbox is up. */
export default function TinaGalleryLightbox({
  item,
  isOpen,
  onClose,
  tinaPayload = null,
}) {
  const [fetched, setFetched] = useState(null)
  const itemId = item?.id ? String(item.id) : ''

  useEffect(() => {
    if (!isOpen || !itemId || tinaPayload?.query) {
      setFetched(null)
      return undefined
    }
    if (!isTinaPreviewFrame()) return undefined
    let cancel = false
    const base = process.env.NEXT_PUBLIC_BASE_PATH || '/portfolio'
    fetch(`${base}/api/tina-gallery/?slug=${encodeURIComponent(itemId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!cancel) setFetched(payload?.query ? payload : null)
      })
      .catch(() => {
        if (!cancel) setFetched(null)
      })
    return () => {
      cancel = true
    }
  }, [isOpen, itemId, tinaPayload])

  const payload = tinaPayload?.query ? tinaPayload : fetched
  if (isOpen && payload?.query && payload?.data) {
    return (
      <TinaLightboxLive
        key={itemId || payload.variables?.relativePath}
        query={payload.query}
        variables={payload.variables}
        data={payload.data}
        isOpen={isOpen}
        onClose={onClose}
        fallbackItem={item}
      />
    )
  }

  return <GalleryLightbox isOpen={isOpen} onClose={onClose} item={item} />
}
