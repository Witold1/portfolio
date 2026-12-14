'use client'

import {useEffect, useMemo, useState} from 'react'
import GalleryGridLayoutToolbar from './GalleryGridLayoutToolbar'
import GalleryGroupToolbar from './GalleryGroupToolbar'
import GalleryGrid from './GalleryGrid'
import GalleryLightbox from './GalleryLightbox'
import ToolbarIcon from '../content/ToolbarIcon'
import {
  getGalleryCategories,
  filterGalleryItems,
  filterVisibleGalleryItems,
  formatGalleryCategoryLabel,
  groupGalleryItems,
  orderGalleryItemsForGrouping,
} from '../../lib/gallery'
import {useGalleryLightboxSynced} from '../../lib/gallery/useGalleryLightboxSynced'
import {useAdminPrefs} from '../admin/AdminPrefsProvider'
import ContentBreadcrumb from '../content/ContentBreadcrumb'
import {GALLERY_INDEX_COPY, mergeIndexCopy} from '../../lib/siteCopy'

export default function GalleryPond(props) {
  return <GalleryPondView {...props} indexDoc={props.indexDoc ?? null} />
}

export function GalleryPondView({
  galleryData,
  galleryCategories,
  galleryLoadError,
  focusItemId = null,
  tinaPayloads = null,
  indexDoc = null,
  headingTinaField = undefined,
  Lightbox = GalleryLightbox,
}) {
  const copy = mergeIndexCopy(GALLERY_INDEX_COPY, indexDoc)
  const loadError = galleryLoadError
  const {showHiddenGallery} = useAdminPrefs()
  const [gridType, setGridType] = useState('uniform')
  const [groupBy, setGroupBy] = useState('none')
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)
  const itemsPerPage = 15

  const visibleItems = useMemo(() => {
    const vis = filterVisibleGalleryItems(galleryData, {showHidden: showHiddenGallery})
    if (!focusItemId) return vis
    if (vis.some((entry) => String(entry.id) === String(focusItemId))) return vis
    const focused = (galleryData || []).find(
      (entry) => String(entry.id) === String(focusItemId),
    )
    return focused ? [focused, ...vis] : vis
  }, [galleryData, showHiddenGallery, focusItemId])

  const {item: modalItem, isOpen, open: openModal, close: closeModal} =
    useGalleryLightboxSynced({
      catalog: visibleItems,
      forcedId: focusItemId,
    })

  const onCardClick = openModal

  useEffect(() => {
    setPage(1)
  }, [filter, groupBy])

  const categories = useMemo(
    () => getGalleryCategories(visibleItems, galleryCategories),
    [visibleItems, galleryCategories],
  )
  const filteredItems = useMemo(
    () => filterGalleryItems(visibleItems, filter),
    [visibleItems, filter],
  )
  const displayItems = useMemo(
    () => orderGalleryItemsForGrouping(filteredItems, groupBy),
    [filteredItems, groupBy],
  )
  const paginatedItems = useMemo(
    () => displayItems.slice(0, page * itemsPerPage),
    [displayItems, page],
  )
  const groupedSections = useMemo(
    () => groupGalleryItems(paginatedItems, groupBy),
    [groupBy, paginatedItems],
  )

  useEffect(() => {
    const focused = focusItemId
      ? (galleryData || []).find((entry) => String(entry.id) === String(focusItemId))
      : null
    const shown = modalItem || focused
    const title = shown ? shown.title || `Gallery Item ${shown.id}` : copy.title
    document.title = title
  }, [modalItem, focusItemId, galleryData, copy.title])

  const selectCategory = (cat) => {
    setFilter((prev) => (cat !== 'all' && prev === cat ? 'all' : cat))
  }

  return (
    <>
      <div className="content-page flex flex-col">
        <div className="content-main flex-grow">
          <div className="content-reading relative">
            <div className="content-breadcrumb-rail">
              <ContentBreadcrumb
                items={[
                  {href: '/', label: 'Home'},
                  {
                    label: copy.heading,
                    title: copy.breadcrumbTitle,
                    tinaField: headingTinaField,
                  },
                ]}
              />
            </div>
            <div className="content-index-body">
              <div className="gallery-toolbar">
                <div
                  role="group"
                  aria-label="Filter by category"
                  className="gallery-cat-row"
                >
                  <ToolbarIcon name="filter" className="gallery-cat-row__icon" />
                  {categories.map((category) => {
                    const pressed = filter === category
                    return (
                      <button
                        key={category}
                        type="button"
                        aria-pressed={pressed}
                        disabled={!!loadError}
                        onClick={() => selectCategory(category)}
                        className={`gallery-cat-chip${pressed ? ' gallery-cat-chip--active' : ''}`}
                      >
                        {formatGalleryCategoryLabel(category)}
                      </button>
                    )
                  })}
                </div>
                <div className="gallery-toolbar__controls">
                  <GalleryGridLayoutToolbar
                    gridType={gridType}
                    onUniform={() => setGridType('uniform')}
                    onVariable={() => setGridType('variable')}
                  />
                  <GalleryGroupToolbar
                    groupBy={groupBy}
                    onNone={() => setGroupBy('none')}
                    onYear={() => setGroupBy('year')}
                    onSeries={() => setGroupBy('series')}
                  />
                </div>
              </div>
              {loadError ? (
                <p className="text-red-600 dark:text-red-400" role="alert">
                  {loadError}
                </p>
              ) : null}
              {!loadError && paginatedItems.length > 0 ? (
                <>
                  {groupedSections ? (
                    <div className="gallery-group-sections">
                      {groupedSections.map((section) => (
                        <section
                          key={section.key}
                          className="gallery-group-section"
                          aria-labelledby={`gallery-group-${section.key}`}
                        >
                          <h2
                            id={`gallery-group-${section.key}`}
                            className="gallery-group-heading"
                          >
                            {section.label}
                          </h2>
                          <GalleryGrid
                            items={section.items}
                            onCardClick={onCardClick}
                            layout={gridType}
                          />
                        </section>
                      ))}
                    </div>
                  ) : (
                    <GalleryGrid
                      items={paginatedItems}
                      onCardClick={onCardClick}
                      layout={gridType}
                    />
                  )}
                  {paginatedItems.length < displayItems.length ? (
                    <button
                      type="button"
                      onClick={() => setPage(page + 1)}
                      className="gallery-load-more"
                    >
                      Load more
                      <svg
                        className="gallery-load-more__icon"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>
                  ) : null}
                </>
              ) : null}
              {!loadError && galleryData.length === 0 ? (
                <p className="text-gray-700 dark:text-gray-300">
                  No gallery items to display.
                </p>
              ) : null}
              {!loadError &&
              visibleItems.length > 0 &&
              paginatedItems.length === 0 ? (
                <p className="text-gray-700 dark:text-gray-300">
                  No items match the selected filter.
                </p>
              ) : null}
            </div>
            <Lightbox
              isOpen={isOpen}
              onClose={closeModal}
              item={modalItem}
              tinaPayload={
                modalItem?.id && tinaPayloads ? tinaPayloads[modalItem.id] : null
              }
            />
          </div>
        </div>
      </div>
    </>
  )
}
