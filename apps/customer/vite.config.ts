import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// The manifest colours are the Oat page ground, read from the tokens at build time.
const tokens = readFileSync(
  new URL('../../docs/design-system/tokens.css', import.meta.url),
  'utf8',
);
const surface = /--surface:\s*(#[0-9a-f]{6})/i.exec(tokens)?.[1] ?? '';

/** ADR 0007: relative paths, proxied to the API. The Origin header is left as the browser sent it. */
const proxy = {
  '/api': { target: 'http://127.0.0.1:3000' },
  '/ws': { target: 'ws://127.0.0.1:3000', ws: true },
};

export default defineConfig({
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['icon.svg', 'icon-180.png'],
      manifest: {
        name: 'LEVEL eat',
        short_name: 'LEVEL eat',
        start_url: '/',
        display: 'standalone',
        theme_color: surface,
        background_color: surface,
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      workbox: {
        // The app shell only: the menu and orders always come from the server.
        globPatterns: ['**/*.{js,css,html,woff2,png,svg}'],
        navigateFallbackDenylist: [/^\/api\//, /^\/ws/],
      },
    }),
  ],
  server: { port: 5173, strictPort: true, proxy },
  preview: { port: 5173, strictPort: true, proxy },
});
