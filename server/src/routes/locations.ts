import type { FastifyInstance } from 'fastify';
import type { Db } from 'mongodb';
import { z } from 'zod';
import { collections } from '../db.js';

const Query = z.object({
  q: z.string().trim().max(80).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export async function locationRoutes(app: FastifyInstance, { db }: { db: Db }) {
  const { locations } = collections(db);

  app.get('/v1/locations', async (req, reply) => {
    const parsed = Query.safeParse(req.query);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { q, limit } = parsed.data;
    const filter = q ? { $text: { $search: q } } : {};
    return locations
      .find(filter, { projection: { _id: 0, slug: 0, geo: 0 } })
      .sort({ name: 1 })
      .limit(limit)
      .toArray();
  });
}
