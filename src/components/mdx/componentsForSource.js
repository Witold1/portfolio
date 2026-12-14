import {H2, H3, H4} from './Headings'
import MdxImg from './MdxImg'
import MdxLink from './MdxLink'

/**
 * Shortcodes loaded only when the MDX source uses them.
 * The full static map stays in `mdxComponents.js` for the local Tina editor.
 */
const OPTIONAL = {
  ActionLink: () => import('./ActionLink'),
  AssetsGrid: () => import('./AssetsGrid'),
  Carousel: () => import('./Carousel'),
  CitationBox: () => import('./CitationBox'),
  CodeSnippet: () => import('./CodeSnippet'),
  CollapsibleSection: () => import('./CollapsibleSection'),
  MediaPresence: () => import('./MediaPresence'),
  Toc: () => import('./Toc'),
  WipReveal: () => import('../content/WipReveal'),
  RotatingTitle: async () => ({
    default: (await import('../content/PageTitle')).RotatingTitle,
  }),
  Footnotes: async () => ({
    default: (await import('./Footnotes')).Footnotes,
  }),
  FootnoteRef: async () => ({
    default: (await import('./Footnotes')).FootnoteRef,
  }),
  FootnoteDefinition: async () => ({
    default: (await import('./Footnotes')).FootnoteDefinition,
  }),
}

function sourceUses(source, name) {
  return source.includes(`<${name}`)
}

export async function componentsForSource(source) {
  const text = typeof source === 'string' ? source : ''
  const components = {
    h2: H2,
    h3: H3,
    h4: H4,
    a: MdxLink,
    img: MdxImg,
  }
  const names = Object.keys(OPTIONAL).filter((name) => sourceUses(text, name))
  await Promise.all(
    names.map(async (name) => {
      const mod = await OPTIONAL[name]()
      components[name] = mod.default
    }),
  )
  return components
}
