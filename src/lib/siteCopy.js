/** Fallback Home / About copy when Tina YAML is unavailable. */

export const HOME_COPY = {
  lede: 'Hello - this is your home for data products, projects, and the ideas behind them.',
  tagline: 'We turn complex data into clear visuals, useful tools, and stories worth exploring.',
  ctaBefore: 'Curious about a collaboration?',
  ctaLinkLabel: "Let's make your data insightful again!",
}

export const ABOUT_COPY = {
  linkedInUrl: 'https://www.linkedin.com/in/vital-yevtushenko/',
  githubUrl: 'https://github.com/Witold1',
}

/** Fallback index chrome when Tina YAML is unavailable. */
export const BLOG_INDEX_COPY = {
  title: "Blog - Witold's Data Consulting",
  heading: 'Blog',
  breadcrumbTitle: 'Data & More blog pages📜',
  description: 'Articles and experiments in data visualization.',
  sidebarIntro: 'Welcome-meow. Notes, experiments, and the occasional data digression.',
  sidebarImage: '/cat.svg',
}

export const PROJECT_INDEX_COPY = {
  title: "Projects - Witold's Data Consulting",
  heading: 'Projects',
  breadcrumbTitle: 'Projects warehouse 📦',
  description: 'Selected projects and technical case studies.',
}

export const GALLERY_INDEX_COPY = {
  title: 'Data and Information Visualization Pond',
  heading: 'Gallery',
  breadcrumbTitle: 'Data and information visualization pond ⛵',
  description: 'Explore my gallery of data and information visualizations',
}

export function mergeIndexCopy(defaults, page) {
  if (!page) return defaults
  const out = {...defaults}
  for (const key of Object.keys(defaults)) {
    const value = page[key]
    if (typeof value === 'string' && value.trim()) out[key] = value
  }
  return out
}

export function publicAssetSrc(path) {
  const raw = typeof path === 'string' ? path.trim() : ''
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  const base = process.env.NEXT_PUBLIC_BASE_PATH || ''
  const file = raw.startsWith('/') ? raw : `/${raw}`
  return `${base}${file}`
}
