'use client'

import ContentLayout from './ContentLayout'
import ContentMetaLine from './ContentMetaLine'
import ContentBreadcrumb from './ContentBreadcrumb'
import WipReveal from './WipReveal'
import {FootnotesProvider} from '../mdx/Footnotes'
import Toc from '../mdx/Toc'
import {CitationProvider} from '../mdx/CitationContext'
import ShareSocialLinks from '../ShareSocialLinks'
import DiscussWithAi from './DiscussWithAi'
import {SITE_ORGANIZATION} from '../../lib/site'
import {isWipContent} from '../../lib/content/wip'
import {PageTitle, PageTitleProvider} from './PageTitle'

/**
 * Shared chrome for MDX detail routes (blog / projects).
 * Pass the MDX body as `children` (App Router RSC `MdxRscBody`).
 */
export default function MdxDetailPage({
  entry,
  tocItems,
  citePageMeta,
  parentLink = null,
  pathPrefix,
  sectionHref,
  sectionLabel,
  shareLead,
  shareFallback,
  showTags = false,
  afterShare = null,
  titleOverride = null,
  tinaFields = null,
  children,
}) {
  const sharePath = `${pathPrefix}/${entry.slug}/`
  const shareText = entry.title
    ? `${shareLead} "${entry.title}" on ${SITE_ORGANIZATION}!`
    : shareFallback
  const showWip = isWipContent(entry)
  const wipTitle =
    pathPrefix === '/projects'
      ? 'This project page is still in progress'
      : 'This article is still in progress'
  const metaLine =
    entry.created || entry.edited || entry.polished || entry.version ? (
      <ContentMetaLine
        created={entry.created}
        edited={entry.edited}
        polished={entry.polished}
        version={entry.version}
        tinaFields={tinaFields}
      />
    ) : undefined

  const breadcrumbItems = [
    {href: '/', label: 'Home'},
    {href: sectionHref, label: sectionLabel},
    {label: entry.title},
  ]

  return (
    <div className="content-page flex flex-col">
      <div className="content-main">
        <div className="content-reading">
          <div className="content-breadcrumb-rail">
            <ContentBreadcrumb items={breadcrumbItems} />
          </div>
          <PageTitleProvider fallbackTitle={entry.title}>
            <ContentLayout
              title={titleOverride || <PageTitle tinaTitleField={tinaFields?.title} />}
              subtitle={entry.subtitle}
              metaLine={metaLine}
              tags={showTags ? entry.tags : undefined}
              parentLink={parentLink}
              className="content-article"
              tinaFields={tinaFields}
            >
              <WipReveal active={showWip} title={wipTitle}>
                <Toc items={tocItems} collapsible defaultOpen={false} />
                <CitationProvider meta={citePageMeta}>
                  <FootnotesProvider>{children}</FootnotesProvider>
                </CitationProvider>
              </WipReveal>
              <div className="mt-10 space-y-4 border-t border-gray-200 pt-6 dark:border-gray-700">
                <DiscussWithAi
                  pagePath={sharePath}
                  title={entry.title}
                  pageKind={pathPrefix === '/projects' ? 'page' : 'article'}
                />
                <ShareSocialLinks sharePath={sharePath} shareText={shareText} />
              </div>
              {afterShare}
            </ContentLayout>
          </PageTitleProvider>
        </div>
      </div>
    </div>
  )
}
