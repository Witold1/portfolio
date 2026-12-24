import {defineConfig} from 'tinacms'
import {CdnImageInput} from './fields/CdnImage'

function cdnImageField(name, label, {required = false, uploadDir} = {}) {
  return {
    type: 'image',
    name,
    label,
    required,
    ...(uploadDir ? {uploadDir: () => uploadDir} : {}),
    ui: {component: CdnImageInput},
  }
}

const mdxEmbedTemplates = [
  {
    name: 'ActionLink',
    label: 'Action link',
    fields: [
      {type: 'string', name: 'href', label: 'URL', required: true},
      {type: 'string', name: 'action', label: 'Action label'},
      {type: 'string', name: 'title', label: 'Title'},
    ],
  },
  {
    name: 'Carousel',
    label: 'Carousel',
    fields: [
      {type: 'string', name: 'caption', label: 'Caption'},
      {
        type: 'object',
        name: 'items',
        label: 'Slides',
        list: true,
        fields: [
          {
            type: 'string',
            name: 'type',
            label: 'Type',
            options: ['image', 'video'],
          },
          cdnImageField('src', 'Src', {required: true}),
          {type: 'string', name: 'alt', label: 'Alt'},
        ],
      },
    ],
  },
  {
    name: 'CitationBox',
    label: 'Citation box',
    fields: [
      {
        type: 'string',
        name: 'title',
        label: 'Heading (optional)',
      },
    ],
  },
  {
    name: 'MediaPresence',
    label: 'Media presence',
    fields: [
      {type: 'string', name: 'title', label: 'Heading'},
      {
        type: 'object',
        name: 'items',
        label: 'Links',
        list: true,
        fields: [
          {type: 'string', name: 'label', label: 'Label'},
          {type: 'string', name: 'href', label: 'URL'},
        ],
      },
    ],
  },
  {
    name: 'RotatingTitle',
    label: 'Rotating title',
    fields: [
      {type: 'string', name: 'variants', label: 'Variants', list: true},
      {type: 'number', name: 'intervalMs', label: 'Interval ms'},
      {type: 'number', name: 'fadeMs', label: 'Fade ms'},
    ],
  },
  {
    name: 'AssetsGrid',
    label: 'Assets grid',
    fields: [
      {
        type: 'string',
        name: 'onClick',
        label: 'Click behavior',
        options: ['lightbox', 'navigate'],
      },
      {
        type: 'string',
        name: 'defaultView',
        label: 'Default view',
        options: ['grid', 'list'],
      },
      {type: 'string', name: 'size', label: 'Size', options: ['sm', 'md']},
      {type: 'boolean', name: 'showGridToggle', label: 'Show grid toggle'},
      {
        type: 'object',
        name: 'items',
        label: 'Items',
        list: true,
        fields: [
          {type: 'string', name: 'href', label: 'Href'},
          {type: 'string', name: 'image', label: 'Image key'},
          {type: 'string', name: 'label', label: 'Label'},
          {type: 'string', name: 'subtitle', label: 'Subtitle'},
          {type: 'string', name: 'notes', label: 'Notes'},
          {type: 'string', name: 'alt', label: 'Alt'},
        ],
      },
    ],
  },
  {
    name: 'CollapsibleSection',
    label: 'Collapsible section',
    fields: [
      {type: 'string', name: 'title', label: 'Title', required: true},
      {type: 'number', name: 'level', label: 'Heading level'},
      {type: 'boolean', name: 'defaultOpen', label: 'Open by default'},
      {type: 'boolean', name: 'showHint', label: 'Show hint'},
      {type: 'rich-text', name: 'children', label: 'Body'},
    ],
  },
  {
    name: 'FootnoteRef',
    label: 'Footnote ref',
    inline: true,
    fields: [{type: 'string', name: 'id', label: 'Id', required: true}],
  },
  {
    name: 'FootnoteDefinition',
    label: 'Footnote definition',
    fields: [
      {type: 'string', name: 'id', label: 'Id', required: true},
      {type: 'rich-text', name: 'children', label: 'Content'},
    ],
  },
  {
    name: 'Footnotes',
    label: 'Footnotes block',
    fields: [
      {type: 'string', name: 'title', label: 'Title'},
      {type: 'rich-text', name: 'children', label: 'Definitions'},
    ],
  },
  {
    name: 'CodeSnippet',
    label: 'Code snippet',
    fields: [
      {type: 'string', name: 'language', label: 'Language'},
      {type: 'string', name: 'code', label: 'Code', ui: {component: 'textarea'}},
    ],
  },
  {
    name: 'WipReveal',
    label: 'WIP reveal',
    fields: [
      {type: 'boolean', name: 'active', label: 'Active'},
      {type: 'string', name: 'title', label: 'Title'},
      {type: 'rich-text', name: 'children', label: 'Body'},
    ],
  },
  {
    name: 'Toc',
    label: 'Table of contents',
    fields: [
      {type: 'string', name: 'title', label: 'Title'},
      {type: 'boolean', name: 'collapsible', label: 'Collapsible'},
      {type: 'boolean', name: 'defaultOpen', label: 'Open by default'},
    ],
  },
]

const articleFields = [
  {
    type: 'string',
    name: 'title',
    label: 'Title',
    isTitle: true,
    required: true,
  },
  {type: 'string', name: 'subtitle', label: 'Subtitle'},
  {
    type: 'string',
    name: 'excerpt',
    label: 'Excerpt',
    ui: {component: 'textarea'},
  },
  {type: 'string', name: 'created', label: 'Created'},
  {type: 'string', name: 'polished', label: 'Polished'},
  {type: 'string', name: 'edited', label: 'Edited'},
  {type: 'string', name: 'version', label: 'Version'},
  {type: 'boolean', name: 'wip', label: 'WIP'},
  {type: 'boolean', name: 'hidden', label: 'Hidden'},
  {type: 'boolean', name: 'major', label: 'Featured / major'},
  {type: 'string', name: 'tags', label: 'Tags', list: true},
  cdnImageField('coverImage', 'Cover image'),
  {type: 'string', name: 'kind', label: 'Kind'},
  {type: 'string', name: 'demoUrl', label: 'Demo URL'},
  {
    type: 'object',
    name: 'creators',
    label: 'Creators',
    list: true,
    fields: [
      {type: 'string', name: 'name', label: 'Name', required: true},
      {type: 'string', name: 'affiliation', label: 'Affiliation'},
    ],
  },
  {
    type: 'rich-text',
    name: 'body',
    label: 'Body',
    isBody: true,
    templates: mdxEmbedTemplates,
  },
]

/**
 * Local Docker stays on the filesystem backend (`TINA_PUBLIC_IS_LOCAL=true`).
 * Production uses TinaCloud when `NEXT_PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN`
 * are present at build time. The site still renders MDX via gray-matter +
 * next-mdx-remote.
 */
const tinaBranch =
  process.env.NEXT_PUBLIC_TINA_BRANCH || process.env.GITHUB_REF_NAME || 'master'
const tinaClientId = process.env.NEXT_PUBLIC_TINA_CLIENT_ID || null
const tinaToken = process.env.TINA_TOKEN || null

export default defineConfig({
  branch: tinaBranch,
  clientId: tinaClientId,
  token: tinaToken,
  build: {
    outputFolder: 'admin',
    publicFolder: 'public',
    basePath: 'portfolio',
    // Vite must bind all interfaces so Docker can publish :4001 to the host browser.
    host: true,
  },
  media: {
    loadCustomStore: async () => {
      const mod = await import('./media/CdnMediaStore')
      return mod.CdnMediaStore
    },
  },
  schema: {
    collections: [
      {
        name: 'blog',
        label: 'Blog posts',
        path: 'content/blogposts',
        format: 'mdx',
        ui: {
          router: ({document}) => {
            const parts = document._sys.breadcrumbs || []
            if (!parts.length) return undefined
            return `/blog/${parts.join('/')}`
          },
        },
        fields: articleFields,
      },
      {
        name: 'blogIndex',
        label: 'Blog page',
        path: 'content/pages',
        format: 'yaml',
        match: {include: 'blog'},
        ui: {
          allowedActions: {create: false, delete: false},
          router: () => '/blog/',
        },
        fields: [
          {
            type: 'string',
            name: 'title',
            label: 'Document title',
            isTitle: true,
            required: true,
          },
          {type: 'string', name: 'heading', label: 'Breadcrumb label'},
          {type: 'string', name: 'breadcrumbTitle', label: 'Breadcrumb hover title'},
          {
            type: 'string',
            name: 'description',
            label: 'Meta description',
            ui: {component: 'textarea'},
          },
          {
            type: 'string',
            name: 'sidebarIntro',
            label: 'Sidebar intro',
            ui: {component: 'textarea'},
          },
          {
            type: 'string',
            name: 'sidebarImage',
            label: 'Sidebar image',
            description: 'Public path, e.g. /cat.svg',
          },
        ],
      },
      {
        name: 'project',
        label: 'Projects',
        path: 'content/projects',
        format: 'mdx',
        ui: {
          router: ({document}) => {
            const parts = document._sys.breadcrumbs || []
            if (!parts.length) return undefined
            return `/projects/${parts.join('/')}`
          },
        },
        fields: articleFields,
      },
      {
        name: 'projectIndex',
        label: 'Projects page',
        path: 'content/pages',
        format: 'yaml',
        match: {include: 'projects'},
        ui: {
          allowedActions: {create: false, delete: false},
          router: () => '/projects/',
        },
        fields: [
          {
            type: 'string',
            name: 'title',
            label: 'Document title',
            isTitle: true,
            required: true,
          },
          {type: 'string', name: 'heading', label: 'Breadcrumb label'},
          {type: 'string', name: 'breadcrumbTitle', label: 'Breadcrumb hover title'},
          {
            type: 'string',
            name: 'description',
            label: 'Meta description',
            ui: {component: 'textarea'},
          },
        ],
      },
      {
        name: 'gallery',
        label: 'Gallery',
        path: 'content/gallery/items',
        format: 'yaml',
        match: {
          exclude: 'README',
        },
        ui: {
          filename: {
            slugify: (values) =>
              String(values?.title || 'gallery-item')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, ''),
          },
          router: ({document}) => {
            const slug = document._sys.filename
            if (!slug) return '/gallery/'
            // Path (not ?item=) — Tina's preview iframe drops query strings.
            return `/gallery/item/${encodeURIComponent(slug)}/`
          },
        },
        defaultItem: () => ({
          title: 'New gallery item',
          type: 'image',
          categories: ['other'],
          hidden: true,
        }),
        fields: [
          {
            type: 'string',
            name: 'title',
            label: 'Title',
            isTitle: true,
            required: true,
          },
          {type: 'string', name: 'subtitle', label: 'Subtitle'},
          {type: 'string', name: 'created', label: 'Created', description: 'YYYY, YYYY-MM, or YYYY-MM-DD'},
          {type: 'string', name: 'polished', label: 'Polished', description: 'Optional revisit date: YYYY, YYYY-MM, or YYYY-MM-DD'},
          {type: 'string', name: 'series', label: 'Series slug'},
          {
            type: 'string',
            name: 'categories',
            label: 'Categories',
            list: true,
            options: [
              {value: 'visualizations', label: 'visualizations'},
              {value: 'analytics', label: 'analytics'},
              {value: 'cartography', label: 'cartography'},
              {value: 'other', label: 'other'},
            ],
          },
          {
            type: 'string',
            name: 'tags',
            label: 'Tags',
            list: true,
          },
          {
            type: 'string',
            name: 'type',
            label: 'Type',
            options: [
              {value: 'image', label: 'Image'},
              {value: 'video', label: 'Video'},
              {value: 'carousel', label: 'Carousel'},
            ],
          },
          cdnImageField('src', 'Primary media', {uploadDir: 'gallery'}),
          {
            type: 'object',
            name: 'slides',
            label: 'Carousel slides',
            list: true,
            fields: [
              {
                type: 'string',
                name: 'type',
                label: 'Type',
                options: [
                  {value: 'image', label: 'Image'},
                  {value: 'video', label: 'Video'},
                ],
              },
              cdnImageField('src', 'Src', {required: true, uploadDir: 'gallery'}),
              {type: 'string', name: 'alt', label: 'Alt'},
            ],
          },
          {
            type: 'string',
            name: 'link',
            label: 'Links',
            list: true,
            description: 'Site path (/blog/…) or external URL',
          },
          {
            type: 'string',
            name: 'notes',
            label: 'Notes',
            ui: {component: 'textarea'},
          },
          {type: 'boolean', name: 'hidden', label: 'Hidden'},
        ],
      },
      {
        name: 'galleryIndex',
        label: 'Gallery page',
        path: 'content/pages',
        format: 'yaml',
        match: {include: 'gallery'},
        ui: {
          allowedActions: {create: false, delete: false},
          router: () => '/gallery/',
        },
        fields: [
          {
            type: 'string',
            name: 'title',
            label: 'Document title',
            isTitle: true,
            required: true,
          },
          {type: 'string', name: 'heading', label: 'Breadcrumb label'},
          {type: 'string', name: 'breadcrumbTitle', label: 'Breadcrumb hover title'},
          {
            type: 'string',
            name: 'description',
            label: 'Meta description',
            ui: {component: 'textarea'},
          },
        ],
      },
      {
        name: 'home',
        label: 'Home',
        path: 'content/pages',
        format: 'yaml',
        match: {include: 'home'},
        ui: {
          allowedActions: {create: false, delete: false},
          router: () => '/',
        },
        fields: [
          {
            type: 'string',
            name: 'title',
            label: 'Title',
            isTitle: true,
            required: true,
          },
          {
            type: 'rich-text',
            name: 'body',
            label: 'Body',
            // YAML collections default to the markdown parser, which leaves
            // JSX embeds as plain text. MDX parsing is what turns Grid and
            // Pipeline into embeds; headings and links stay normal rich text.
            parser: {type: 'mdx'},
            templates: [
              {
                name: 'Grid',
                label: 'Grid',
                fields: [
                  {
                    type: 'string',
                    name: 'itemIds',
                    label: 'Gallery items',
                    list: true,
                    description: 'Gallery YAML slugs, in display order',
                  },
                ],
              },
              {
                name: 'Pipeline',
                label: 'Pipeline',
                fields: [
                  {type: 'string', name: 'words', label: 'Word cloud', list: true},
                  {
                    type: 'object',
                    name: 'stages',
                    label: 'Stages',
                    list: true,
                    ui: {
                      itemProps: (item) => ({label: item?.title || item?.kicker || 'Stage'}),
                    },
                    fields: [
                      {type: 'string', name: 'kicker', label: 'Kicker'},
                      {type: 'string', name: 'title', label: 'Title'},
                      {type: 'string', name: 'chips', label: 'Chips', list: true},
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        name: 'about',
        label: 'About',
        path: 'content/pages',
        format: 'yaml',
        match: {include: 'about'},
        ui: {
          allowedActions: {create: false, delete: false},
          router: () => '/about/',
        },
        fields: [
          {
            type: 'string',
            name: 'title',
            label: 'Title',
            isTitle: true,
            required: true,
          },
          {type: 'string', name: 'linkedInUrl', label: 'LinkedIn URL'},
          {type: 'string', name: 'githubUrl', label: 'GitHub URL'},
          {type: 'string', name: 'avatar', label: 'Avatar path', description: 'Public path, e.g. /about-avatar.png'},
          {
            type: 'rich-text',
            name: 'body',
            label: 'Body',
          },
        ],
      },
    ],
  },
})
