import {notFound} from 'next/navigation'
import MdxDetailPage from '../../../../components/content/MdxDetailPage'
import MdxRscBody from '../../../../components/mdx/MdxRscBody'
import {citeMetaForProject} from '../../../../lib/content/citation'
import {
  loadMdxDetailProps,
  mdxSlugParams,
} from '../../../../lib/content/mdxDetailProps'
import {devArticleElement} from '../../../../lib/tina/devServer'
import {absolutePageUrl, SITE_ORGANIZATION} from '../../../../lib/site'

export async function generateStaticParams() {
  return mdxSlugParams('projects')
}

export async function generateMetadata({params}) {
  const slugParts = (await params).slug
  const slug = Array.isArray(slugParts) ? slugParts.join('/') : slugParts
  try {
    const props = loadMdxDetailProps({
      collection: 'projects',
      slug,
      citeMeta: citeMetaForProject,
      citationLabel: 'projects',
    })
    if (!props) return {}
    const {entry} = props
    const title = `${entry.title} - Witold's Data Consulting`
    const description = entry.excerpt || entry.subtitle || 'Project entry'
    const pathname = `/projects/${slug}/`
    return {
      title,
      description,
      alternates: {canonical: absolutePageUrl(pathname)},
      openGraph: {
        type: 'article',
        siteName: SITE_ORGANIZATION,
        title,
        description,
        url: absolutePageUrl(pathname),
        ...(entry.coverImage ? {images: [entry.coverImage]} : {}),
      },
      ...(entry.hidden === true ? {robots: {index: false, follow: false}} : {}),
    }
  } catch {
    return {}
  }
}

export default async function ProjectPage({params}) {
  const slugParts = (await params).slug
  const slug = Array.isArray(slugParts) ? slugParts.join('/') : slugParts

  const mdx = loadMdxDetailProps({
    collection: 'projects',
    slug,
    citeMeta: citeMetaForProject,
    citationLabel: 'projects',
  })
  if (!mdx) notFound()

  const {entry, tocItems, citePageMeta, parentLink} = mdx
  const {content, ...entryMeta} = entry
  const body = <MdxRscBody source={content} />
  const live = await devArticleElement({
    collection: 'project',
    slug,
    pathPrefix: '/projects',
    sectionHref: '/projects/',
    sectionLabel: 'Projects',
    shareLead: 'See',
    shareFallback: 'Check out this project!',
    tocItems,
    parentLink,
    children: body,
  })
  if (live) return live

  return (
    <MdxDetailPage
      entry={entryMeta}
      tocItems={tocItems}
      citePageMeta={citePageMeta}
      parentLink={parentLink}
      pathPrefix="/projects"
      sectionHref="/projects/"
      sectionLabel="Projects"
      shareLead="See"
      shareFallback="Check out this project!"
    >
      {body}
    </MdxDetailPage>
  )
}
