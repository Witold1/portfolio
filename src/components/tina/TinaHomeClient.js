'use client'

import {useTina} from 'tinacms/dist/react'
import HomeView from '../home/HomeView'
import HomeRichBody, {homeBodyIsRichText} from '../home/HomeRichBody'
import {fallbackHomeBlocks} from '../../lib/content/homeBlocks'
import {tinaSelectForm} from '../../lib/tina/documentPath'

export default function TinaHomeClient({
  query,
  variables,
  data,
  mosaicCatalog = [],
  fallbackTiles = [],
}) {
  const selectForm = tinaSelectForm('home', variables)
  const {data: live} = useTina({
    query,
    variables,
    data,
    ...(selectForm ? {experimental___selectFormByFormId: selectForm} : {}),
  })
  const body = live?.home?.body
  if (homeBodyIsRichText(body)) {
    return <HomeRichBody body={body} mosaicCatalog={mosaicCatalog} />
  }
  return <HomeView blocks={fallbackHomeBlocks(fallbackTiles)} mosaicCatalog={mosaicCatalog} />
}
