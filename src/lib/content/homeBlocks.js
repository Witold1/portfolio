import {pickMosaicTiles} from './homeMosaic'
import {HOME_COPY} from '../siteCopy'

function looseJson(expr) {
  const quoted = expr.replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:/g, '$1"$2":')
  return JSON.parse(quoted)
}

function propValue(attrs, name) {
  const token = `${name}={`
  const start = attrs.indexOf(token)
  if (start < 0) return undefined
  const i = start + token.length
  const open = attrs[i]
  const close = open === '[' ? ']' : open === '{' ? '}' : ''
  if (!close) return undefined
  let depth = 0
  for (let j = i; j < attrs.length; j += 1) {
    if (attrs[j] === open) depth += 1
    else if (attrs[j] === close) {
      depth -= 1
      if (depth === 0) return looseJson(attrs.slice(i, j + 1))
    }
  }
  return undefined
}

function pushText(blocks, raw) {
  const text = String(raw || '').trim()
  if (!text) return
  const link = /\[([^\]]+)\]\(([^)]+)\)\s*$/.exec(text)
  if (!link) {
    blocks.push({kind: 'text', text})
    return
  }
  blocks.push({
    kind: 'text',
    text: text.slice(0, link.index).trim(),
    linkLabel: link[1],
    linkHref: link[2],
  })
}

/**
 * Turn `content/pages/home.yaml` body into HomeView blocks.
 * Grid and Pipeline tags are the only embeds.
 */
export function homeBlocksFromBody(body, catalog) {
  if (typeof body !== 'string' || !body.trim()) return null
  const blocks = []
  const re = /<(Grid|Pipeline)\b([^]*?)\/>/g
  let last = 0
  let match = re.exec(body)
  while (match) {
    pushText(blocks, body.slice(last, match.index))
    if (match[1] === 'Grid') {
      blocks.push({
        kind: 'grid',
        tiles: pickMosaicTiles(catalog, propValue(match[2], 'itemIds')),
      })
    } else {
      blocks.push({
        kind: 'pipeline',
        words: propValue(match[2], 'words'),
        stages: propValue(match[2], 'stages'),
      })
    }
    last = match.index + match[0].length
    match = re.exec(body)
  }
  pushText(blocks, body.slice(last))
  return blocks.length ? blocks : null
}

/** Same section order when the home document cannot be read. */
export function fallbackHomeBlocks(tiles) {
  return [
    {kind: 'text', text: HOME_COPY.lede},
    {kind: 'grid', tiles: tiles || []},
    {kind: 'text', text: HOME_COPY.tagline},
    {kind: 'pipeline'},
    {
      kind: 'text',
      text: HOME_COPY.ctaBefore,
      linkLabel: HOME_COPY.ctaLinkLabel,
      linkHref: '/about/',
    },
  ]
}
