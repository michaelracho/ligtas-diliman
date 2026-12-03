import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const SITE_URL = (process.env.SITE_URL || '').replace(/\/+$/, '');

// Fills in the absolute URL for canonical / social tags and writes sitemap + robots.
function seoPlugin() {
  return {
    name: 'ligtas-seo',
    transformIndexHtml(html) {
      if (SITE_URL) return html.replaceAll('__SITE_URL__', SITE_URL);
      // No URL known yet: drop the tags that need an absolute URL.
      return html
        .split('\n')
        .filter((line) => !line.includes('__SITE_URL__'))
        .join('\n');
    },
    generateBundle() {
      const robots = SITE_URL
        ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
        : `User-agent: *\nAllow: /\n`;
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
      if (SITE_URL) {
        const today = new Date().toISOString().slice(0, 10);
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE_URL}/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority></url>\n</urlset>\n`;
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [
    react(),
    seoPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Ligtas Diliman - UP Diliman Disaster Management Information System',
        short_name: 'Ligtas Diliman',
        description:
          'Weather alerts, evacuation points, emergency reporting, responder tracking, quick dial and first aid for the UP Diliman community.',
        theme_color: '#7B1113',
        background_color: '#EDF0EE',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        lang: 'en-PH',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,woff}'],
        navigateFallback: 'index.html',
        // Live data (weather, quakes, routing, map tiles) is always fetched from the network.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.hostname.endsWith('tile.openstreetmap.org'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'osm-tiles', expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 14 } },
          },
        ],
      },
    }),
  ],
  build: { chunkSizeWarningLimit: 900 },
});
