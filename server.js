import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const DIST_DIR = path.resolve(__dirname, 'dist');
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const HAS_DIST = fs.existsSync(path.join(DIST_DIR, 'index.html'));

app.disable('x-powered-by');

const BLOCKED_PATH = /^\/(?:node_modules|scripts|docs|tmp|src|app|\.git|\.github|\.aistudio)(?:\/|$)|^\/(?:package(?:-lock)?\.json|bun\.lock|server\.js|metadata\.json|vite\.config\.ts|tsconfig\.json|_config\.yml|\.env(?:\..*)?)$|\.zip$/i;

function send404(req, res) {
  const baseDir = HAS_DIST ? DIST_DIR : PUBLIC_DIR;
  const notFoundFile = path.join(baseDir, '404.html');
  if (req.accepts('html') && fs.existsSync(notFoundFile)) {
    return res.status(404).sendFile(notFoundFile);
  }
  return res.status(404).json({ error: 'Not Found' });
}

app.use((req, res, next) => {
  let decodedPath = req.path;
  try {
    decodedPath = decodeURIComponent(req.path);
  } catch {
    return res.status(400).send('Bad Request');
  }
  if (!HAS_DIST && /^\/(?:src|@vite|@fs|@react-refresh|node_modules\/\.vite)(?:\/|$)/.test(decodedPath)) {
    return next();
  }
  if (BLOCKED_PATH.test(decodedPath)) {
    return send404(req, res);
  }
  return next();
});

async function start() {
  if (HAS_DIST) {
    app.use(express.static(DIST_DIR, {
      dotfiles: 'ignore',
      index: ['index.html'],
      extensions: ['html'],
      maxAge: '1h',
    }));
    app.use(send404);
    app.listen(PORT, HOST, () => {
      console.log(`Dạo Việt server listening at http://${HOST}:${PORT} (serving dist)`);
    });
    return;
  }

  // Fallback for cold containers or running `npm run dev` before `npm run build`
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    root: __dirname,
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });

  app.use(express.static(PUBLIC_DIR, {
    dotfiles: 'ignore',
    index: false,
    extensions: ['html'],
  }));

  app.use(vite.middlewares);

  app.use(async (req, res, next) => {
    if (req.method !== 'GET' || !req.accepts('html')) return next();
    const cleanPath = req.path;
    if (cleanPath === '/' || cleanPath === '/index.html') {
      try {
        const raw = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');
        const html = await vite.transformIndexHtml(req.originalUrl, raw);
        return res.status(200).type('html').send(html);
      } catch (err) {
        vite.ssrFixStacktrace(err);
        return next(err);
      }
    }
    return next();
  });

  app.use(send404);
  app.listen(PORT, HOST, () => {
    console.log(`Dạo Việt dev server listening at http://${HOST}:${PORT} (Vite middleware + public)`);
  });
}

start().catch((err) => {
  console.error('Failed to start Dạo Việt server:', err);
  process.exit(1);
});
