import {notFound} from 'next/navigation'
import MdxDetailPage from '../../../../components/content/MdxDetailPage'
import MdxRscBody from '../../../../components/mdx/MdxRscBody'
import {BLOG_COLLECTION} from '../../../../lib/content'
import {citeMetaForBlogPost} from '../../../../lib/content/citation'
import {
  loadMdxDetailProps,
  mdxSlugParams,
} from '../../../../lib/content/mdxDetailProps'
import {devArticleElement} from '../../../../lib/tina/devServer'
import {absolutePageUrl, SITE_ORGANIZATION} from '../../../../lib/site'

export async function generateStaticParams() {
  return mdxSlugParams(BLOG_COLLECTION)
}

export async function generateMetadata({params}) {
  const slugParts = (await params).slug
  const slug = Array.isArray(slugParts) ? slugParts.join('/') : slugParts
  try {
    const props = loadMdxDetailProps({
      collection: BLOG_COLLECTION,
      slug,
      citeMeta: citeMetaForBlogPost,
      citationLabel: 'blog',
    })
    if (!props) return {}
    const {entry} = props
    const title = `${entry.title} - Witold's Data Consulting`
    const description = entry.excerpt || entry.subtitle || 'Blog post'
    const pathname = `/blog/${slug}/`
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

export default async function BlogPostPage({params}) {
  const slugParts = (await params).slug
  const slug = Array.isArray(slugParts) ? slugParts.join('/') : slugParts

  const mdx = loadMdxDetailProps({
    collection: BLOG_COLLECTION,
    slug,
    citeMeta: citeMetaForBlogPost,
    citationLabel: 'blog',
  })
  if (!mdx) notFound()

  const {entry, tocItems, citePageMeta, parentLink} = mdx
  const {content, ...entryMeta} = entry
  const body = <MdxRscBody source={content} />
  const live = await devArticleElement({
    collection: 'blog',
    slug,
    pathPrefix: '/blog',
    sectionHref: '/blog/',
    sectionLabel: 'Blog',
    shareLead: 'Read',
    shareFallback: 'Check out this post!',
    showTags: true,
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
      pathPrefix="/blog"
      sectionHref="/blog/"
      sectionLabel="Blog"
      shareLead="Read"
      shareFallback="Check out this post!"
      showTags
    >
      {body}
    </MdxDetailPage>
  )
}
