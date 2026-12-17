import Fastify from 'fastify';
import cors from '@fastify/cors';
import type { Db } from 'mongodb';
import { healthRoutes } from './routes/health.js';
import { locationRoutes } from './routes/locations.js';

/** Builds the app without listening, so tests can use app.inject(). */
export async function buildApp(db: Db, opts: { corsOrigin?: string; logger?: boolean } = {}) {
  const app = Fastify({ logger: opts.logger ?? false });
  await app.register(cors, { origin: opts.corsOrigin ?? false });
  await app.register(
    async (api) => {
      await api.register(healthRoutes, { db });
      await api.register(locationRoutes, { db });
    },
    { prefix: '/api' },
  );
  return app;
}
