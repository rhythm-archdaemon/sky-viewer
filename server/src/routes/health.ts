import type { FastifyInstance } from 'fastify';
import type { Db } from 'mongodb';

export async function healthRoutes(app: FastifyInstance, { db }: { db: Db }) {
  app.get('/health', async () => {
    await db.command({ ping: 1 });
    return { ok: true };
  });
}
