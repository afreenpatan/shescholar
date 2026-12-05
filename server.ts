import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { SheScholarDatabase } from './server/db.js';
import { createSheScholarApp } from './server/app.js';

async function startServer() {
  const PORT = Number(process.env.PORT ?? 3000);
  const database = new SheScholarDatabase();
  const app = createSheScholarApp(database);

  // Daily opportunity expiry automation sweep
  const dayMs = 24 * 60 * 60 * 1000;
  setInterval(() => {
    database.runExpirySweep();
  }, dayMs).unref();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SheScholar running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SheScholar server:', err);
  process.exit(1);
});
