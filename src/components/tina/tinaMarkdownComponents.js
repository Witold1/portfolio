'use client'

import React from 'react'
import {tinaField} from 'tinacms/dist/react'
import {TinaMarkdown} from 'tinacms/dist/rich-text'
import galleryConfig from '../../../content/config/gallery-settings.json'
import {mdxComponents} from '../mdx/mdxComponents'
import {getMediaBaseUrl, resolveMediaUrl} from '../../lib/mediaUrl'

const mediaBaseUrl = getMediaBaseUrl(galleryConfig.mediaBaseUrl)

function isTinaRichTree(value) {
  if (!value) return false
  if (Array.isArray(value)) return true
  if (typeof value !== 'object') return false
  return (
    value.type === 'root' ||
    Array.isArray(value.children) ||
    typeof value.type === 'string'
  )
}

function TinaRichChildren({content}) {
  if (content == null || content === false) return null
  if (React.isValidElement(content)) return content
  if (isTinaRichTree(content)) {
    return <TinaMarkdown content={content} components={tinaMarkdownComponents} />
  }
  return content
}

function stripTinaMeta(props = {}) {
  const {_content_source, ...rest} = props
  return rest
}

function safeTinaField(obj) {
  try {
    return obj ? tinaField(obj) : undefined
  } catch {
    return undefined
  }
}

function withClassFix(Tag) {
  return function TinaHtmlTag({class: classAttr, className, children, ...rest}) {
    const merged = [className, classAttr].filter(Boolean).join(' ') || undefined
    return (
      <Tag className={merged} {...stripTinaMeta(rest)}>
        {children}
      </Tag>
    )
  }
}

function withTinaWrap(Component, inline = false) {
  return function TinaBound(props) {
    const Tag = inline ? 'span' : 'div'
    return (
      <Tag data-tina-field={safeTinaField(props)} className="contents">
        <Component {...stripTinaMeta(props)} />
      </Tag>
    )
  }
}

function TinaCarousel(props) {
  const clean = stripTinaMeta(props)
  const items = (clean.items || []).map((slide) => ({
    ...slide,
    src: resolveMediaUrl(slide?.src || '', mediaBaseUrl),
  }))
  const Carousel = mdxComponents.Carousel
  return <Carousel {...clean} items={items} />
}

function TinaCollapsibleSection({children, ...props}) {
  const CollapsibleSection = mdxComponents.CollapsibleSection
  return (
    <CollapsibleSection {...stripTinaMeta(props)}>
      <TinaRichChildren content={children} />
    </CollapsibleSection>
  )
}

function TinaFootnotes({children, ...props}) {
  const Footnotes = mdxComponents.Footnotes
  return (
    <Footnotes {...stripTinaMeta(props)}>
      <TinaRichChildren content={children} />
    </Footnotes>
  )
}

function TinaFootnoteDefinition({children, ...props}) {
  const FootnoteDefinition = mdxComponents.FootnoteDefinition
  return (
    <FootnoteDefinition {...stripTinaMeta(props)}>
      <TinaRichChildren content={children} />
    </FootnoteDefinition>
  )
}

function TinaWipReveal({children, ...props}) {
  const WipReveal = mdxComponents.WipReveal
  return (
    <WipReveal {...stripTinaMeta(props)}>
      <TinaRichChildren content={children} />
    </WipReveal>
  )
}

function TinaHtmlBlock({value}) {
  if (!value) return null
  return (
    <div className="tina-md-html" dangerouslySetInnerHTML={{__html: String(value)}} />
  )
}

function TinaHtmlInline({value}) {
  if (!value) return null
  return (
    <span
      className="tina-md-html-inline"
      dangerouslySetInnerHTML={{__html: String(value)}}
    />
  )
}

/**
 * Same site widgets as MDX, adapted for TinaMarkdown.
 * Body prose (p/h2/lists) is not per-node `data-tina-field` — that made Tina
 * replace the preview with an inline editor and blank the page.
 * Shortcodes still map to the embed in the sidebar.
 */
export const tinaMarkdownComponents = {
  ...mdxComponents,
  ActionLink: withTinaWrap(mdxComponents.ActionLink),
  AssetsGrid: withTinaWrap(mdxComponents.AssetsGrid),
  Carousel: withTinaWrap(TinaCarousel),
  CitationBox: withTinaWrap(mdxComponents.CitationBox),
  CodeSnippet: withTinaWrap(mdxComponents.CodeSnippet),
  CollapsibleSection: withTinaWrap(TinaCollapsibleSection),
  Footnotes: withTinaWrap(TinaFootnotes),
  FootnoteDefinition: withTinaWrap(TinaFootnoteDefinition),
  FootnoteRef: withTinaWrap(mdxComponents.FootnoteRef, true),
  MediaPresence: withTinaWrap(mdxComponents.MediaPresence),
  RotatingTitle: withTinaWrap(mdxComponents.RotatingTitle),
  Toc: withTinaWrap(mdxComponents.Toc),
  WipReveal: withTinaWrap(TinaWipReveal),
  html: TinaHtmlBlock,
  html_inline: TinaHtmlInline,
  a: mdxComponents.a,
  img: mdxComponents.img,
  p: withClassFix('p'),
  ol: withClassFix('ol'),
  ul: withClassFix('ul'),
  li: withClassFix('li'),
  blockquote: withClassFix('blockquote'),
  h1: withClassFix('h1'),
  h2: mdxComponents.h2,
  h3: mdxComponents.h3,
  h4: mdxComponents.h4,
  h5: withClassFix('h5'),
  h6: withClassFix('h6'),
}
