'use client'

import TinaPageLive from './TinaPageLive'
import BlogIndexView from '../content/BlogIndexView'

/** Local-dev blog index: live YAML heading and sidebar, same post list. */
export default function BlogIndexDev({ posts, tina, indexDoc }) {
  if (tina?.query && tina?.data) {
    return (
      <TinaPageLive
        query={tina.query}
        variables={tina.variables}
        data={tina.data}
        collection="blogIndex"
      >
        {(liveDoc) => <BlogIndexView posts={posts} indexDoc={liveDoc || indexDoc} />}
      </TinaPageLive>
    )
  }
  return <BlogIndexView posts={posts} indexDoc={indexDoc} />
}
