import '../styles/globals.css'
import SiteShell from '../components/SiteShell'
import {SITE_ORGANIZATION} from '../lib/site'
import {themeInitScript} from '../lib/theme'

const assetBase = process.env.NEXT_PUBLIC_BASE_PATH || ''

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href={`${assetBase}/favicon.svg`} type="image/svg+xml" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_ORGANIZATION} />
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{__html: themeInitScript()}} />
      </head>
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  )
}
