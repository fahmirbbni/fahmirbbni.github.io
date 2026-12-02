/**
 * Vite plugin: renders src/content → static HTML at build time (and on every
 * request in dev), then emits hosting files (security headers, robots, sitemap).
 * Result: zero runtime templating, full content for crawlers and no-JS visitors.
 */
import { cspMeta, headersFile } from './security.js';

const TEMPLATES = '/src/templates/sections.js';
const CONTENT = '/src/content/profile.js';

export default function renderPlugin() {
  let server;
  let isBuild = false;

  const load = async (id) => (server ? server.ssrLoadModule(id) : import(new URL(`..${id}`, import.meta.url).href));

  return {
    name: 'portfolio-render',

    configResolved(config) {
      isBuild = config.command === 'build';
    },

    configureServer(devServer) {
      server = devServer;
    },

    // Content or template edits change the HTML itself, so reload the page.
    hotUpdate({ file }) {
      if (/\/src\/(content|templates)\//.test(file)) {
        this.environment.hot.send({ type: 'full-reload' });
        return [];
      }
    },

    transformIndexHtml: {
      order: 'pre',
      async handler(source) {
        const { Head, Body } = await load(TEMPLATES);
        const csp = isBuild ? `<meta http-equiv="Content-Security-Policy" content="${cspMeta()}" />` : '';
        return source
          .replace('<!--app-head-->', `${csp}\n${Head()}`)
          .replace('<!--app-body-->', Body().toString());
      },
    },

    async generateBundle() {
      const { site } = await load(CONTENT);
      const today = new Date().toISOString().slice(0, 10);
      const files = {
        _headers: headersFile(),
        'robots.txt': `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`,
        'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site.url}/</loc><lastmod>${today}</lastmod></url>\n</urlset>\n`,
      };
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
}
