import { defineConfig } from 'vite';

/** ADR 0007: relative paths, proxied to the API. The Origin header is left as the browser sent it. */
const proxy = {
  '/api': { target: 'http://127.0.0.1:3000' },
  '/ws': { target: 'ws://127.0.0.1:3000', ws: true },
};

export default defineConfig({
  server: { port: 5174, strictPort: true, proxy },
  preview: { port: 5174, strictPort: true, proxy },
});
