import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeCatalog, FLOATS_PER_STAR, type CatalogManifest } from '../../src/catalog/format';

const manifestPath = 'public/data/catalog-manifest.json';

describe.skipIf(!existsSync(manifestPath))('built catalog (public/data)', () => {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as CatalogManifest;

  it.each(manifest.tiers.map((t) => [t.maxMag, t] as const))(
    'tier mag ≤ %s decodes and is sane',
    (_m, tier) => {
      const buf = readFileSync(`public/data/${tier.file}`);
      const cat = decodeCatalog(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
      expect(cat.count).toBe(tier.count);
      let prev = -Infinity;
      for (let i = 0; i < cat.count; i++) {
        const [ra, dec, mag] = [
          cat.data[i * FLOATS_PER_STAR]!,
          cat.data[i * FLOATS_PER_STAR + 1]!,
          cat.data[i * FLOATS_PER_STAR + 2]!,
        ];
        expect(ra >= 0 && ra < 360 && Math.abs(dec) <= 90 && mag <= tier.maxMag).toBe(true);
        expect(mag).toBeGreaterThanOrEqual(prev); // sorted brightest first
        prev = mag;
      }
    },
  );

  it('brightest star is Sirius (mag ≈ −1.44, RA ≈ 101.3°)', () => {
    const t = manifest.tiers[0]!;
    const buf = readFileSync(`public/data/${t.file}`);
    const cat = decodeCatalog(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
    expect(cat.data[2]).toBeCloseTo(-1.44, 1);
    expect(cat.data[0]).toBeCloseTo(101.29, 1);
  });
});
