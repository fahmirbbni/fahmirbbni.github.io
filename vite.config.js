import { defineConfig } from 'vite';
import renderPlugin from './build/render-plugin.js';

export default defineConfig({
  base: '/new-portofolio/',
  plugins: [renderPlugin()],
  build: {
    target: 'es2022',
    sourcemap: false,
    assetsInlineLimit: 0, // keep every asset a real file so the CSP never needs `data:` fonts
    // three.js (~130 kB gzipped) sits in the lazily imported 3D chunk, loaded after first paint.
    chunkSizeWarningLimit: 700,
  },
  server: { port: 5173 },
  preview: { port: 4173 },
});
