import BlogIndexView from '../../../components/content/BlogIndexView'
import {BLOG_COLLECTION, getAllContent} from '../../../lib/content'
import {indexMetadata} from '../../../lib/content/indexMeta'
import {loadPageYaml} from '../../../lib/content/pageYaml'
import {stripUndefined} from '../../../lib/stripUndefined'
import {BLOG_INDEX_COPY} from '../../../lib/siteCopy'
import {devBlogIndexElement} from '../../../lib/tina/devServer'

export const metadata = indexMetadata(BLOG_INDEX_COPY, 'blog.yaml', '/blog/')

export default async function BlogIndexPage() {
  const posts = stripUndefined(getAllContent(BLOG_COLLECTION))
  const indexDoc = stripUndefined(loadPageYaml('blog.yaml'))
  const live = await devBlogIndexElement({posts, indexDoc})
  if (live) return live
  return <BlogIndexView posts={posts} indexDoc={indexDoc} />
}
