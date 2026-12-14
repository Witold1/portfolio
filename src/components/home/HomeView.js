import Link from 'next/link'
import HomeMosaicBanner from './HomeMosaicBanner'
import HomePipeline from './HomePipeline'
import {pickMosaicTiles} from '../../lib/content/homeMosaic'

function TextSection({block, isLede}) {
  const Tag = isLede ? 'h1' : 'p'
  const linkHref = block.linkHref || '/about/'
  const link = block.linkLabel ? (
    <>
      {' '}
      <Link href={linkHref}>{block.linkLabel}</Link>
    </>
  ) : null

  return (
    <div className={`content-rail home-intro${isLede ? ' home-intro--banner' : ''}`}>
      <Tag className="home-intro__lede">
        {link ? (
          <>
            <span data-tina-field={block.tinaField}>{block.text}</span>
            {link}
          </>
        ) : (
          <span data-tina-field={block.tinaField}>{block.text}</span>
        )}
      </Tag>
    </div>
  )
}

export default function HomeView({blocks = [], mosaicCatalog = []}) {
  let seenText = false

  return (
    <div className="content-page flex flex-col">
      <div className="content-main content-main--home flex-grow">
        {blocks.map((block, index) => {
          if (block.kind === 'text') {
            const isLede = !seenText
            seenText = true
            return <TextSection key={`text-${index}`} block={block} isLede={isLede} />
          }
          if (block.kind === 'grid') {
            const tiles = block.tiles || pickMosaicTiles(mosaicCatalog, block.itemIds)
            return <HomeMosaicBanner key={`grid-${index}`} tiles={tiles} tinaField={block.tinaField} />
          }
          if (block.kind === 'pipeline') {
            return (
              <HomePipeline
                key={`pipeline-${index}`}
                cloudWords={block.words}
                stages={block.stages}
                tinaField={block.tinaField}
              />
            )
          }
          return null
        })}
      </div>
    </div>
  )
}
