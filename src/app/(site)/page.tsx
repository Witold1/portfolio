import type {Metadata} from 'next'
import '../../styles/home.css'
import HomeView from '../../components/home/HomeView'
import {getHomeDraftData} from '../../lib/content/homeDraft'
import {devHomeElement} from '../../lib/tina/devServer'
import {fallbackHomeBlocks, homeBlocksFromBody} from '../../lib/content/homeBlocks'
import {loadPageYaml} from '../../lib/content/pageYaml'
import {absolutePageUrl, SITE_ORGANIZATION} from '../../lib/site'

export const metadata: Metadata = {
  title: "Home - Witold's Data Consulting",
  description:
    "Data visualization, project write-ups, and notes from Witold's Data Consulting.",
  alternates: {canonical: absolutePageUrl('/')},
  openGraph: {
    type: 'website',
    siteName: SITE_ORGANIZATION,
    title: "Home - Witold's Data Consulting",
    description:
      "Data visualization, project write-ups, and notes from Witold's Data Consulting.",
    url: absolutePageUrl('/')
  }
}

export default async function Home() {
  const draft = getHomeDraftData()
  const page = loadPageYaml('home.yaml')
  const blocks =
    homeBlocksFromBody(page?.body, draft.mosaicCatalog) ||
    fallbackHomeBlocks(draft.mosaicTiles)
  const live = await devHomeElement({
    mosaicCatalog: draft.mosaicCatalog,
    fallbackTiles: draft.mosaicTiles,
  })
  if (live) return live
  return <HomeView blocks={blocks} mosaicCatalog={draft.mosaicCatalog} />
}
