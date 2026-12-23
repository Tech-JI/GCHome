import { defineConfig } from 'astro/config';
import { dining } from './services/dining.mjs';

async function serveDining(req, res) {
  const response = await dining(new URL(req.url, 'http://localhost'), req.method);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(await response.text());
  return req.url;
}

export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: {
    plugins: [{
      name: 'gchome-dining',
      enforce: 'pre',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (new URL(req.url, 'http://localhost').pathname !== '/api/dining/') return next();
          serveDining(req, res).catch(next);
        });
      },
    }],
    // Static preview strips Vite plugins. Handle this path before the static fallback.
    preview: { proxy: { '^/api/dining/($|[?])': { bypass: serveDining } } },
  },
});
