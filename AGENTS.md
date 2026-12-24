<!-- BEGIN:tina-agent-rules -->

## TinaCMS

This project uses TinaCMS for local editing of MDX content. Schema lives in
`tina/config.ts`. Blog and project bodies stay as MDX under `content/blogposts`
and `content/projects`; gallery cards stay as YAML under `content/gallery/items`;
home, about, and the Gallery / Projects / Blog index pages stay as YAML under `content/pages`.
The site still loads MDX with gray-matter and gallery YAML with `loadGallery()`.
Production (`next build`, static export) renders those files only. When
`NEXT_PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN` are set, the static build also runs
`tinacms build` and ships `/admin`. Page bundles still stub `tinacms`; visual
editing on the public pages stays `npm run dev` only.

- Docs: prefer https://tina.io/docs/ over stale memory; start with frameworks/next.
- Local admin: with `npm run dev`, open `/portfolio/admin/index.html`.
- TinaCloud admin: after a credentialed Pages build, open
  `/portfolio/admin/index.html` on the deployed site and sign in. Local Docker
  stays on the filesystem backend.
- Visual editing (`npm run dev` only): collections set `ui.router`; detail pages use `useTina` +
  `TinaMarkdown` when Tina can parse the MDX body. MDX shortcodes must be
  listed as rich-text `templates` in `tina/config.ts` and mapped in
  `src/components/tina/tinaMarkdownComponents.js` or they show as raw text.
  Posts Tina marks as `invalid_markdown` still run `useTina` (sidebar + title
  fields) and keep the normal MDX body. JSX `{…}` expressions are a common cause.
  Home, About, Blog page, Projects page, and Gallery page collections route
  to `/`, `/about/`, `/blog/`, `/projects/`, and `/gallery/` with `useTina`.
  Home body is rich text. Grid and Pipeline are the only embeds.
  Index lists still come from posts, projects, and gallery items.
  Gallery YAML opens `/gallery/item/<slug>/` (iframe drops `?item=`). That page
  is the same pond + lightbox as `/gallery/`, with `useTina` on the focused
  item. Pond clicks in the visual editor keep that lightbox; they do not use a
  separate item layout.
  Media Manager lists the published assets CDN (`manifest.json` at
  `mediaBaseUrl`) plus unpublished files in the assets repo. Dev Docker
  mounts `witold1-portfolio-assets` at `/assets`; uploads write
  `assets/originals/` (then optimize / CI for CDN). Image fields still
  store CDN-relative keys. The media API is local-dev only.
- Do not commit secrets. TinaCloud `clientId` / `token` are optional (local mode).
- Commit `tina/tina-lock.json`. TinaCloud indexes the schema from that file.
- Generated: `tina/__generated__/` and `public/admin/` are produced by `tinacms`;
  treat them as build output unless the repo already tracks admin HTML.

<!-- END:tina-agent-rules -->
