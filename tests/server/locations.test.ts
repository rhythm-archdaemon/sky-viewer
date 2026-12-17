import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { MongoClient } from 'mongodb';
import { buildApp } from '../../server/src/app';
import { collections, ensureIndexes } from '../../server/src/db';
import { seedLocations } from '../../server/src/seed-data';

let mongo: MongoMemoryServer;
let client: MongoClient;
let app: Awaited<ReturnType<typeof buildApp>>;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  client = await MongoClient.connect(mongo.getUri());
  const db = client.db('test');
  await ensureIndexes(db);
  await collections(db).locations.insertMany(seedLocations.map((d) => ({ ...d })));
  app = await buildApp(db);
});

afterAll(async () => {
  await app?.close();
  await client?.close();
  await mongo?.stop();
});

describe('server', () => {
  it('GET /api/health pings MongoDB', async () => {
    const res = await app.inject({ url: '/api/health' });
    expect(res.json()).toEqual({ ok: true });
  });
  it('GET /api/v1/locations returns seeded presets without internal fields', async () => {
    const res = await app.inject({ url: '/api/v1/locations' });
    const body = res.json();
    expect(body).toHaveLength(seedLocations.length);
    expect(body[0]).not.toHaveProperty('_id');
    expect(body[0]).not.toHaveProperty('geo');
  });
  it('supports text search and validates input', async () => {
    expect((await app.inject({ url: '/api/v1/locations?q=kathmandu' })).json()[0].name).toBe(
      'Kathmandu',
    );
    expect((await app.inject({ url: '/api/v1/locations?limit=0' })).statusCode).toBe(400);
  });
});
