import {MDXRemote} from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import {componentsForSource} from './componentsForSource'

/** Server-only MDX body for App Router detail pages. */
export default async function MdxRscBody({source}) {
  if (typeof source !== 'string' || !source.trim()) return null
  const components = await componentsForSource(source)
  return (
    <MDXRemote
      source={source}
      components={components}
      options={{mdxOptions: {remarkPlugins: [remarkGfm]}}}
    />
  )
}
