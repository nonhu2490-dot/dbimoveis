import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import healthHandler from './api/health.js';
import adminLoginHandler from './api/admin-login.js';
import blobUploadHandler from './api/blob-upload.js';
import blobDeleteHandler from './api/blob-delete.js';
import aiAnalyzeHandler from './api/ai-analyze.js';
import sitemapHandler from './api/sitemap.js';

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.all('/api/health', (req, res) => healthHandler(req, res));
  app.all('/api/admin-login', (req, res) => adminLoginHandler(req, res));
  app.all('/api/blob-upload', (req, res) => blobUploadHandler(req, res));
  app.all('/api/blob-delete', (req, res) => blobDeleteHandler(req, res));
  app.all('/api/ai-analyze', (req, res) => aiAnalyzeHandler(req, res));
  app.get('/sitemap.xml', (req, res) => sitemapHandler(req, res));
  app.get('/robots.txt', (req, res) => sitemapHandler(req, res));

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (_req, res) => {
      res.sendFile('dist/index.html', { root: '.' });
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
