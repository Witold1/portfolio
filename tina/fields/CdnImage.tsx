import React from 'react'
import {useCMS, wrapFieldsWithMeta} from 'tinacms'

const MEDIA_BASE = 'https://witold1.github.io/witold1-blog-assets'
const VIDEO_EXT = /\.(mp4|webm|ogg|ogv|mov|m4v)$/i

function previewUrl(value: string) {
  const raw = value.trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) {
    if (VIDEO_EXT.test(raw.split('?')[0] || '')) {
      return raw.replace(/\.(mp4|webm|ogg|ogv|mov|m4v)(\?|$)/i, '.thumb.webp$2')
    }
    return raw
  }
  const key = raw.replace(/^\/+/, '')
  if (VIDEO_EXT.test(key)) {
    return `${MEDIA_BASE}/${key.replace(VIDEO_EXT, '.thumb.webp')}`
  }
  if (/\.(webp|jpe?g|png|gif)$/i.test(key) && !/\.thumb\.webp$/i.test(key)) {
    return `${MEDIA_BASE}/${key.replace(/\.(webp|jpe?g|png|gif)$/i, '.thumb.webp')}`
  }
  return `${MEDIA_BASE}/${key}`
}

function CdnImageInner(props) {
  const cms = useCMS()
  const value = typeof props.input?.value === 'string' ? props.input.value : ''
  const preview = previewUrl(value)

  const choose = () => {
    const uploadDir = props.field?.uploadDir
    const directory = typeof uploadDir === 'function' ? uploadDir(props.form?.getState?.().values) : ''
    cms.media.open({
      directory: directory || '',
      onSelect: (media) => {
        const item = Array.isArray(media) ? media[0] : media
        const parsed =
          typeof cms.media?.store?.parse === 'function' ? cms.media.store.parse(item) : item?.id
        props.input.onChange(parsed || '')
      },
    })
  }

  return (
    <div>
      {preview ? (
        <img
          src={preview}
          alt=""
          style={{
            display: 'block',
            maxWidth: '100%',
            maxHeight: 160,
            objectFit: 'contain',
            marginBottom: 8,
            background: '#f4f4f5',
          }}
        />
      ) : null}
      <div style={{display: 'flex', gap: 8}}>
        <button type="button" onClick={choose}>
          {value ? 'Replace' : 'Select'}
        </button>
        {value ? (
          <button type="button" onClick={() => props.input.onChange('')}>
            Clear
          </button>
        ) : null}
      </div>
      {value ? (
        <p style={{margin: '6px 0 0', fontSize: 12, lineHeight: 1.4, wordBreak: 'break-all'}}>
          {value}
        </p>
      ) : null}
    </div>
  )
}

/** Image/video picker that stores a CDN-relative key (or an absolute URL). */
export const CdnImageInput = wrapFieldsWithMeta(CdnImageInner)
