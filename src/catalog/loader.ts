import { idbGet, idbSet } from '../cache/idb';
import { decodeCatalog, type CatalogManifest, type DecodedCatalog } from './format';

const BASE = `${import.meta.env.BASE_URL}data/`;

/** Pick the tier: `?mag=7` in the URL selects a fainter tier (benchmarking); default is the brightest. */
function chooseTier(m: CatalogManifest) {
  const want = Number(new URLSearchParams(location.search).get('mag'));
  return m.tiers.find((t) => t.maxMag === want) ?? m.tiers[0]!;
}

/**
 * Loads the star catalog. Files are content-hashed, so a cached copy under the same filename is
 * always valid; IndexedDB makes repeat visits instant (Notion Phase 0 · 02).
 */
export async function loadCatalog(): Promise<DecodedCatalog & { maxMag: number; source: string }> {
  const manifest = (await (
    await fetch(`${BASE}catalog-manifest.json`, { cache: 'no-cache' })
  ).json()) as CatalogManifest;
  const tier = chooseTier(manifest);
  const key = `catalog:${tier.file}`;
  let buf = await idbGet<ArrayBuffer>(key).catch(() => undefined);
  if (!buf) {
    const res = await fetch(BASE + tier.file);
    if (!res.ok) throw new Error(`Catalog fetch failed: ${res.status}`);
    buf = await res.arrayBuffer();
    idbSet(key, buf).catch(() => {}); // cache failures must never break loading
  }
  return { ...decodeCatalog(buf), maxMag: tier.maxMag, source: manifest.source };
}
