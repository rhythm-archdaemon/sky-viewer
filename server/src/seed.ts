import { loadConfig } from './config.js';
import { collections, connect } from './db.js';
import { seedLocations } from './seed-data.js';

/** Idempotent: upserts by slug, safe to run repeatedly. */
const config = loadConfig();
const { client, db } = await connect(config.MONGODB_URI, config.MONGODB_DB);
const { locations } = collections(db);
const res = await locations.bulkWrite(
  seedLocations.map((doc) => ({
    replaceOne: { filter: { slug: doc.slug }, replacement: doc, upsert: true },
  })),
);
console.log(`locations: ${res.upsertedCount} inserted, ${res.modifiedCount} updated`);
await client.close();
