import { writeFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const SITE = 'https://yijian0706.github.io/Interactive-Equipment-Showcase/';

export default defineConfig({
  base: '/Interactive-Equipment-Showcase/',
  build: { rollupOptions: { input: ['index.html', '404.html'] } },
  plugins: [react(), {
    name: 'site-files',
    transformIndexHtml: html => {
      for (const [a] of html.matchAll(/<a [^>]*href="https?:[^>]*>/g)) if (!a.includes(SITE) && !a.includes('nofollow')) throw Error(`External link without nofollow: ${a}`);
      return html.replaceAll('{{site}}', SITE).replaceAll('{{year}}', new Date().getFullYear());
    },
    closeBundle() {
      writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
      writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url>
<loc>${SITE}</loc>
<lastmod>${new Date().toISOString().slice(0, 19)}+00:00</lastmod>
<priority>1.0000</priority>
</url>
</urlset>
`);
    },
  }],
});
