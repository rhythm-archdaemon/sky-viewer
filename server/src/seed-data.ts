import { CITY_PRESETS } from '../../src/state/cities.js';
import type { LocationDoc } from './db.js';

/** Seeds come from the same list the client bundles as its offline fallback. */
export const seedLocations: LocationDoc[] = CITY_PRESETS.map((c) => ({
  ...c,
  geo: { type: 'Point', coordinates: [c.lonDeg, c.latDeg] },
}));
