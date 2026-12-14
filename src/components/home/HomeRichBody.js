'use client'

import Link from 'next/link'
import {TinaMarkdown} from 'tinacms/dist/rich-text'
import HomeMosaicBanner from './HomeMosaicBanner'
import HomePipeline from './HomePipeline'
import {pickMosaicTiles} from '../../lib/content/homeMosaic'

function HomeProse({children, banner, as: Tag}) {
  return (
    <div className={`content-rail home-intro${banner ? ' home-intro--banner' : ''}`}>
      <Tag className="home-intro__lede">{children}</Tag>
    </div>
  )
}

const PROSE_TYPES = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p'])

/** First paragraph or heading is the lede. Mark it on the node so a second render stays the same. */
function withFirstProseBanner(body) {
  if (!body || !Array.isArray(body.children)) return body
  let marked = false
  return {
    ...body,
    children: body.children.map((node) => {
      if (marked || !node || !PROSE_TYPES.has(node.type)) return node
      marked = true
      return {...node, banner: true}
    }),
  }
}

function HomeLink({url, href, children}) {
  const to = (typeof url === 'string' && url) || (typeof href === 'string' && href) || ''
  if (!to) return children
  if (to.startsWith('/')) return <Link href={to}>{children}</Link>
  return (
    <a href={to} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

function homeMarkdownComponents(mosaicCatalog) {
  function prose(tag) {
    return function Prose({children, banner}) {
      const isBanner = banner === true
      return (
        <HomeProse banner={isBanner} as={tag || (isBanner ? 'h1' : 'p')}>
          {children}
        </HomeProse>
      )
    }
  }

  return {
    h1: prose('h1'),
    h2: prose('p'),
    h3: prose('p'),
    h4: prose('p'),
    h5: prose('p'),
    h6: prose('p'),
    p: prose(null),
    a: HomeLink,
    Grid({itemIds}) {
      return <HomeMosaicBanner tiles={pickMosaicTiles(mosaicCatalog, itemIds)} />
    },
    Pipeline({words, stages}) {
      return (
        <HomePipeline
          cloudWords={Array.isArray(words) ? words : null}
          stages={Array.isArray(stages) ? stages : null}
        />
      )
    },
  }
}

export default function HomeRichBody({body, mosaicCatalog = []}) {
  return (
    <div className="content-page flex flex-col">
      <div className="content-main content-main--home flex-grow">
        <TinaMarkdown content={withFirstProseBanner(body)} components={homeMarkdownComponents(mosaicCatalog)} />
      </div>
    </div>
  )
}

export function homeBodyIsRichText(body) {
  if (!body || body.type !== 'root' || !Array.isArray(body.children)) return false
  if (body.children.length === 1 && body.children[0]?.type === 'invalid_markdown') return false
  return true
}
