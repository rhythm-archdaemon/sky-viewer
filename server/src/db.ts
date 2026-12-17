import { MongoClient, type Collection, type Db } from 'mongodb';

/** Collection document shapes. Add new collections here so typing and indexes stay in one place. */
export interface LocationDoc {
  slug: string;
  name: string;
  latDeg: number;
  lonDeg: number;
  elevationM: number;
  timeZone: string;
  /** GeoJSON point for $near queries: [lon, lat]. */
  geo: { type: 'Point'; coordinates: [number, number] };
}

export interface Collections {
  locations: Collection<LocationDoc>;
}

export const collections = (db: Db): Collections => ({
  locations: db.collection<LocationDoc>('locations'),
});

export async function ensureIndexes(db: Db): Promise<void> {
  const { locations } = collections(db);
  await locations.createIndexes([
    { key: { slug: 1 }, unique: true },
    { key: { geo: '2dsphere' } },
    { key: { name: 'text' } },
  ]);
}

export async function connect(uri: string, dbName: string) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  const db = client.db(dbName);
  await ensureIndexes(db);
  return { client, db };
}
