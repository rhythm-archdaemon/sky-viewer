import { describe, expect, it } from 'vitest';
import {
  CATALOG_MAGIC,
  CATALOG_VERSION,
  decodeCatalog,
  FLOATS_PER_STAR,
  HEADER_BYTES,
} from '../../src/catalog/format';

describe('catalog format', () => {
  it('round-trips a header and records', () => {
    const buf = new ArrayBuffer(HEADER_BYTES + FLOATS_PER_STAR * 4);
    const v = new DataView(buf);
    v.setUint32(0, CATALOG_MAGIC, true);
    v.setUint32(4, CATALOG_VERSION, true);
    v.setUint32(8, 1, true);
    new Float32Array(buf, HEADER_BYTES).set([101.287, -16.716, -1.46, 0.0, -546, -1223]);
    const c = decodeCatalog(buf);
    expect(c.count).toBe(1);
    expect(c.data[2]).toBeCloseTo(-1.46, 5);
  });
  it('rejects foreign files', () => {
    expect(() => decodeCatalog(new ArrayBuffer(16))).toThrow();
  });
});
