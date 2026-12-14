'use client'

import {useTina} from 'tinacms/dist/react'
import {TinaMarkdown} from 'tinacms/dist/rich-text'
import {tinaMarkdownComponents} from './tinaMarkdownComponents'
import {safeTinaField} from '../../lib/tina/safeField'
import {tinaSelectForm} from '../../lib/tina/documentPath'

function avatarSrc(path) {
  const raw = typeof path === 'string' ? path.trim() : ''
  const rel = raw || '/about-avatar.png'
  if (/^https?:\/\//i.test(rel)) return rel
  const base = process.env.NEXT_PUBLIC_BASE_PATH || ''
  const file = rel.startsWith('/') ? rel : `/${rel}`
  return `${base}${file}`
}

export default function TinaAboutClient({query, variables, data}) {
  const selectForm = tinaSelectForm('about', variables)
  const {data: live} = useTina({
    query,
    variables,
    data,
    ...(selectForm ? {experimental___selectFormByFormId: selectForm} : {}),
  })
  const doc = live?.about

  return (
    <div className="content-page flex flex-col">
      <div className="content-main flex-grow">
        <div className="content-reading">
          <article className="about-intro">
            <h1 className="sr-only" data-tina-field={safeTinaField(doc, 'title')}>
              {doc?.title || 'About'}
            </h1>

            <div className="about-intro__copy about-intro__richtext">
              <TinaMarkdown content={doc?.body} components={tinaMarkdownComponents} />
            </div>

            <div className="about-intro__media" data-tina-field={safeTinaField(doc, 'avatar')}>
              <img
                className="about-intro__avatar"
                src={avatarSrc(doc?.avatar)}
                alt=""
                width={280}
                height={280}
              />
            </div>
          </article>
        </div>
      </div>
    </div>
  )
}
