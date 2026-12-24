# Witold's Data Consulting

[![Website](https://img.shields.io/badge/Website-live-22863a?style=flat-square)](https://witold1.github.io/portfolio/)<br>
![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=222)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-dev%20and%20prod%20envs-2496ED?style=flat-square&logo=docker&logoColor=white)
[![GitHub Pages](https://img.shields.io/badge/Host-GitHub%20Pages-222222?style=flat-square&logo=github&logoColor=white)](https://github.com/Witold1/portfolio/tree/master/content)<br>
![CMS](https://img.shields.io/badge/CMS-Tina%20local%20%2B%20MDX%2FYAML-1B1F24?style=flat-square)
[![Media CMS](https://img.shields.io/badge/Media%20CMS-GitHub%20and%20GitHub%20Actions-1B1F24?style=flat-square)](https://github.com/Witold1/witold1-blog-assets)<br>
![Status](https://img.shields.io/badge/Status-wip-orange?style=flat-square)
![AI Assistance](https://img.shields.io/badge/AI--Assistance-high-informational?style=flat-square)

A portfolio website built with Next.js, Tailwind CSS, and Docker, deployed to GitHub Pages.

## Features

### Blog and projects

Content lives in `content/` as MDX with YAML front matter. Both collections share the same reading experience:

- **Rich MDX** — table of contents, footnotes, collapsible sections, code snippets, image carousels, and media grids
- **Publishing metadata** — dates, tags, featured posts, WIP banners, and optional `hidden` drafts (preview via `/admin`)
- **Citations** — per-page citation box with copyable BibTeX and plain text
- **Share and discuss** — social links plus “Discuss with AI” shortcuts (ChatGPT, Claude, Perplexity, Gemini)

### Gallery

Visualizations are one YAML file per item in `content/gallery/items/`:

- Category filters, grid or list layout, uniform or variable card sizing, and pagination
- Lightbox for images, video, and multi-slide carousels — open state is a shareable `?item=` URL
- Media files live in the separate [witold1-blog-assets](https://github.com/Witold1/witold1-blog-assets) repo; YAML and MDX reference CDN-relative keys

### Site-wide

- Light, dark, or system theme with responsive navigation
- Open Graph titles in the form `… - Witold's Data Consulting`
- **TinaCMS**: local editing at `/portfolio/admin/index.html` (`npm run dev`). With TinaCloud credentials in the Pages build, the same admin path is published for signed-in Cloud editing, including visual preview on the public pages. Cloud Media Manager can browse the published assets CDN; uploads stay on local Tina.
- `/settings/` for local-only browser settings: show hidden content, toggle a debug panel, pick date calendar style
- Static GitHub Pages deploy unchanged (`npm run build` → `output: 'export'`)

### Build and deploy

- Static export (`output: 'export'`) with `basePath` `/portfolio/` for GitHub Pages
- Docker Compose for live-reload dev and an Nginx preview of the production static tree

## Content Engine

- MDX content root: `content/` (see `content/_README.md` for layout)
- Blog posts: `content/blogposts/*.mdx` → `/blog` and `/blog/[slug]`
- Project posts: `content/projects/*.mdx` → `/projects` and `/projects/[...slug]`
- Gallery data: `content/gallery/items/*.yaml` + `content/config/gallery-settings.json` (loaded at build via `src/lib/gallery/loadItems.js`)
- Site config: `content/config/popular-posts.json`, `content/config/home-mosaic.json`

Media files are not stored in this repo. Set `mediaBaseUrl` in `content/config/gallery-settings.json` (or `NEXT_PUBLIC_MEDIA_BASE_URL`) and keep CDN-relative keys in YAML/MDX.

## Pages

- `/` — Home (intro, mosaic, pipeline)
- `/about` — About / contact
- `/blog` — Blog index (tags, featured vs chronological)
- `/blog/[slug]` — Blog post
- `/projects` — Project listing
- `/projects/[...slug]` — Project write-up
- `/gallery` — Visualization gallery
- `/sitemap` — HTML sitemap
- `/admin/index.html` — Tina dashboard (`npm run dev`, and on static Pages when TinaCloud credentials are present at build time)
- `/settings/` — Local browser settings (not indexed)
- Missing URLs → `src/app/not-found.js` → `out/404.html`

## Setup

Ensure Docker Desktop is installed and running.

**Requirements:** Node.js 22+ (Tina local datalayer). Prefer Docker.

**Development** (Tina admin + Next live reload via Docker):

```bash
docker compose -f docker/docker-compose.dev.yml up --build
# site:  http://localhost:3000/portfolio/
# admin: http://localhost:3000/portfolio/admin/index.html
```

If `node_modules` was built under another Node major, recreate the volume:

```bash
docker compose -f docker/docker-compose.dev.yml down
docker volume rm my-next-app-dev_node_modules
docker compose -f docker/docker-compose.dev.yml up --build
```

Host Node works too (`npm run dev`) if you have Node 22+ installed, but Docker remains the supported path.

**Production preview** (static export served by Nginx — rebuild after changes):

```bash
docker compose -f docker/docker-compose.prod.yml up --build -d
```

Or build/run the prod image directly:

```bash
docker build -f docker/Dockerfile.prod -t my-next-app-prod .
docker run -p 3000:80 my-next-app-prod
```

Access at `http://localhost:3000/portfolio/` (dev and prod).

Docker Desktop’s port link always opens `http://localhost:3000/` (it does not know your `basePath`). Prod Nginx redirects that to the full URL; bookmark `/portfolio/` if you use the link often.

The production Docker image serves static files from `out/` (generated by `next build` with `output: 'export'`). Nginx mirrors the GitHub Pages `/portfolio/` path locally. GitHub Pages deployment does not use Docker — see below.

**Switching dev ↔ prod:** stop one before starting the other (both use port 3000):

```bash
docker compose -f docker/docker-compose.dev.yml down
docker compose -f docker/docker-compose.prod.yml up --build -d
```

## GitHub Pages

`next.config.js` sets `basePath` and `assetPrefix` to `/portfolio`. The workflow in `.github/workflows/deploy.yml` needs `contents: write` and `pages: write`.

```bash
git push origin main
```

In the GitHub repo: **Settings → Pages → Deploy from a branch → `gh-pages`**.

Live site: [https://witold1.github.io/portfolio/](https://witold1.github.io/portfolio/).

## Troubleshooting

- **404:** Settings → Pages should use the `gh-pages` branch. Confirm `out/` files landed there.
- **403 on Actions:** grant Read and write in Settings → Actions → General.
- **Links ignore `basePath`:** `basePath` must match the repo name; check `out/` for `index.html` under each route.
- **CSS missing:** verify `tailwind.config.js`, `postcss.config.js`, and `out/_next/static/css/`.
- **Images missing:** `src` in `content/gallery/items/*.yaml` should be CDN-relative keys; check `content/config/gallery-settings.json` / `NEXT_PUBLIC_MEDIA_BASE_URL`.
- **Theme:** stored preference vs system; `dark` class should toggle on `<html>`.
- **Duplicate footer:** only `SiteShell` (from `src/app/layout.tsx`) should render `<Footer />`.
- **Build errors on projects:** App Router `src/app/(site)/projects/[...slug]/page.js` must match files under `content/projects/`.
