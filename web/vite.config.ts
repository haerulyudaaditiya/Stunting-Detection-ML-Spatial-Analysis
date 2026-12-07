import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = path.resolve(__dirname, '../docs');
const DIST_DIR = path.resolve(__dirname, 'dist');

const ROOT_ASSETS = [
  'revision_manifest.json',
  'predictor.js',
  'province_data.js',
  'cluster_profiles.js',
] as const;

const CONTENT_TYPES: Record<string, string> = {
  '.json': 'application/json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
};

function researchAssetsPlugin(basePath: string): Plugin {
  const normalizedBase = basePath === './' ? '/' : basePath.endsWith('/') ? basePath : `${basePath}/`;

  return {
    name: 'research-assets-bridge',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = (req.url || '/').split('?')[0] ?? '/';
        let rel = rawUrl;
        if (normalizedBase !== '/' && rel.startsWith(normalizedBase)) {
          rel = '/' + rel.slice(normalizedBase.length);
        }
        rel = rel.replace(/^\/+/, '');

        const isAllowedRoot = (ROOT_ASSETS as readonly string[]).includes(rel);
        const isAllowedModel = rel.startsWith('models/paper_final/') && rel.endsWith('.json') && !rel.includes('..');

        if (!isAllowedRoot && !isAllowedModel) {
          next();
          return;
        }

        const filePath = path.resolve(DOCS_DIR, rel);
        if (!filePath.startsWith(DOCS_DIR + path.sep) || !fs.existsSync(filePath)) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }

        const ext = path.extname(filePath);
        res.setHeader('Content-Type', CONTENT_TYPES[ext] ?? 'application/octet-stream');
        fs.createReadStream(filePath).pipe(res);
      });
    },
    closeBundle() {
      if (!fs.existsSync(DIST_DIR)) return;
      for (const filename of ROOT_ASSETS) {
        const src = path.join(DOCS_DIR, filename);
        const dest = path.join(DIST_DIR, filename);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, dest);
        }
      }
      const modelsSrc = path.join(DOCS_DIR, 'models/paper_final');
      const modelsDest = path.join(DIST_DIR, 'models/paper_final');
      if (fs.existsSync(modelsSrc)) {
        fs.mkdirSync(modelsDest, { recursive: true });
        for (const file of fs.readdirSync(modelsSrc)) {
          if (file.endsWith('.json')) {
            fs.copyFileSync(path.join(modelsSrc, file), path.join(modelsDest, file));
          }
        }
      }
    },
  };
}

export default defineConfig(() => {
  const basePath = process.env.VITE_BASE_PATH || './';
  return {
    base: basePath,
    plugins: [react(), tailwindcss(), researchAssetsPlugin(basePath)],
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      target: 'es2022',
    },
  };
});
