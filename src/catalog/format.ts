/**
 * Binary catalog format shared by tools/catalog-build (writer) and the client (reader).
 * Little-endian. Header then interleaved Float32 records.
 */
export const CATALOG_MAGIC = 0x53564331; // "SVC1"
export const CATALOG_VERSION = 1;
/** raDeg, decDeg, mag, ci(B−V), pmRaMasYr, pmDecMasYr */
export const FLOATS_PER_STAR = 6;
export const HEADER_BYTES = 16; // magic u32, version u32, count u32, reserved u32

export interface DecodedCatalog {
  count: number;
  /** Interleaved records, FLOATS_PER_STAR per star. */
  data: Float32Array;
}

export function decodeCatalog(buf: ArrayBuffer): DecodedCatalog {
  const view = new DataView(buf);
  if (view.getUint32(0, true) !== CATALOG_MAGIC) throw new Error('Not a Sky Viewer catalog');
  const version = view.getUint32(4, true);
  if (version !== CATALOG_VERSION) throw new Error(`Unsupported catalog version ${version}`);
  const count = view.getUint32(8, true);
  return { count, data: new Float32Array(buf, HEADER_BYTES, count * FLOATS_PER_STAR) };
}

export interface CatalogTier {
  maxMag: number;
  file: string;
  count: number;
  bytes: number;
}

export interface CatalogManifest {
  version: number;
  source: string;
  tiers: CatalogTier[];
}
