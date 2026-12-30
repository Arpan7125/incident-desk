import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { isDatabaseConnected } from './config/db.js';
import { env } from './config/env.js';
import { demoCookie, demoSandbox } from './demo/sandbox.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { requireDatabase } from './middleware/requireDatabase.js';
import { incidentRoutes } from './routes/incidentRoutes.js';
import { getStats } from './services/statsService.js';

const clientBuildPath = fileURLToPath(new URL('../../client/dist', import.meta.url));

export function createApp() {
  const app = express();
  if (env.demo) app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: env.clientOrigin }));
  app.use(express.json({ limit: '20kb' }));
  if (env.demo) app.use(demoCookie);

  app.get('/api/health', (req, res) => {
    const connected = isDatabaseConnected();
    res.status(connected ? 200 : 503).json({
      status: connected ? 'ok' : 'unavailable',
      database: connected ? 'connected' : 'disconnected',
    });
  });

  app.use('/api', requireDatabase);
  if (env.demo) app.use('/api', demoSandbox);
  app.use('/api/incidents', incidentRoutes);
  app.get('/api/stats', async (req, res) => {
    res.json(await getStats());
  });
  app.use('/api', notFoundHandler);

  // After `npm run build`, the API also serves the React app from one port.
  if (existsSync(clientBuildPath)) {
    app.use(express.static(clientBuildPath));
    // React Router owns every other URL, so a page refresh must return index.html.
    app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: clientBuildPath }));
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
