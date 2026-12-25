import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Serves hanzi-writer-data JSON files locally during dev (9,500+ characters offline).
 * When ONLINE_BUILD=true (e.g. GitHub Pages / Netlify / Vercel), skips copying 9,500+ JSONs
 * so the web bundle stays ultra-light (~750 KB) and fetches strokes cleanly from jsDelivr CDN.
 */
function hanziDataPlugin() {
  const dataDir = path.resolve(__dirname, 'node_modules/hanzi-writer-data');
  const isOnlineBuild = process.env.ONLINE_BUILD === 'true' || process.env.GITHUB_ACTIONS === 'true';

  return {
    name: 'hanzi-writer-data-local',
    configureServer(server) {
      server.middlewares.use('/hanzi-data', (req, res, next) => {
        const cleanUrl = (req.url || '').split('?')[0].replace(/^\/+/, '');
        const decoded = decodeURIComponent(cleanUrl);
        if (!decoded.endsWith('.json') || decoded.includes('..')) {
          return next();
        }
        const filePath = path.join(dataDir, decoded);
        if (fs.existsSync(filePath)) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'public, max-age=31536000');
          fs.createReadStream(filePath).pipe(res);
          return;
        }
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Character data not found' }));
      });
    },
    writeBundle(options) {
      if (isOnlineBuild) return;
      const outDir = options.dir || path.resolve(__dirname, 'dist');
      const targetDir = path.join(outDir, 'hanzi-data');
      if (fs.existsSync(dataDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
        for (const file of fs.readdirSync(dataDir)) {
          if (file.endsWith('.json') && file !== 'package.json') {
            fs.copyFileSync(path.join(dataDir, file), path.join(targetDir, file));
          }
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), hanziDataPlugin()],
  server: {
    port: 5173,
    strictPort: false,
  },
});
