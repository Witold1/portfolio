const path = require('path');
const webpack = require('webpack');
const pkg = require('./package.json');

const isStaticExport = process.env.STATIC_EXPORT === '1';
const cloudVisualEditing = Boolean(
  String(process.env.NEXT_PUBLIC_TINA_CLIENT_ID || '').trim() &&
    String(process.env.TINA_TOKEN || '').trim(),
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isStaticExport ? { output: 'export' } : {}),
  basePath: '/portfolio',
  assetPrefix: '/portfolio/',
  trailingSlash: true,
  transpilePackages: ['witold1-blog-telemetry'],
  env: {
    NEXT_PUBLIC_APP_VERSION: pkg.version,
    NEXT_PUBLIC_BASE_PATH: '/portfolio',
    /** Full site origin for citations, OG, canonical (default: GitHub Pages host). */
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || 'https://witold1.github.io',
    /** Fallback when frontmatter has no citationAuthor / author */
    NEXT_PUBLIC_DEFAULT_CITATION_AUTHOR: process.env.NEXT_PUBLIC_DEFAULT_CITATION_AUTHOR || '',
    /** Optional CDN/origin prefix for relative media keys (gallery, future MDX assets). */
    NEXT_PUBLIC_MEDIA_BASE_URL: process.env.NEXT_PUBLIC_MEDIA_BASE_URL || '',
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    /** Allow gallery `src` hotlinks; extend when you add new hosts. */
    remotePatterns: [
      { protocol: 'https', hostname: 'witold1.github.io', pathname: '/**' },
      { protocol: 'https', hostname: '*.github.io', pathname: '/**' },
      { protocol: 'https', hostname: 'dl.dropboxusercontent.com', pathname: '/**' },
      { protocol: 'https', hostname: '*.dropboxusercontent.com', pathname: '/**' },
      { protocol: 'https', hostname: 'www.dropbox.com', pathname: '/**' },
      { protocol: 'https', hostname: 'storage.googleapis.com', pathname: '/**' },
      { protocol: 'https', hostname: '*.googleusercontent.com', pathname: '/**' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com', pathname: '/**' },
      { protocol: 'https', hostname: '*.amazonaws.com', pathname: '/**' },
      { protocol: 'https', hostname: '*.s3.amazonaws.com', pathname: '/**' },
      { protocol: 'https', hostname: '*.cloudfront.net', pathname: '/**' },
      { protocol: 'https', hostname: '*.blob.core.windows.net', pathname: '/**' },
      { protocol: 'https', hostname: 'images.unsplash.com', pathname: '/**' },
      { protocol: 'https', hostname: 'picsum.photos', pathname: '/**' },
      { protocol: 'http', hostname: 'localhost', pathname: '/**' },
      { protocol: 'http', hostname: '127.0.0.1', pathname: '/**' },
    ],
  },
  webpack: (config, {dev}) => {
    if (!dev && !cloudVisualEditing) {
      const stub = path.resolve(__dirname, 'src/lib/tina/prodStub.js')
      const devServerProd = path.resolve(__dirname, 'src/lib/tina/devServer.prod.js')
      const devClientProd = path.resolve(__dirname, 'src/lib/tina/devClient.prod.js')
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^tinacms(\/.*)?$/, stub),
        new webpack.NormalModuleReplacementPlugin(
          /tina[\\/]devServer(\.js)?$/,
          devServerProd,
        ),
        new webpack.NormalModuleReplacementPlugin(
          /tina[\\/]devClient(\.js)?$/,
          devClientProd,
        ),
      )
    }
    return config
  },
};

module.exports = nextConfig;
