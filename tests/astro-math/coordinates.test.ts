import { describe, expect, it } from 'vitest';
import {
  equatorialToHorizontal,
  equatorialToUnitVector,
  getLocalSiderealTimeDeg,
  horizontalToVector,
  skyMatrix,
} from '../../src/astro-math';

const POLARIS = { ra: 37.95456, dec: 89.26411 };

describe('equatorial → horizontal', () => {
  it.each([27.7172, 51.5, -10, 64.1])(
    'Polaris altitude ≈ latitude %f (README verification target)',
    (lat) => {
      const lst = getLocalSiderealTimeDeg(Date.UTC(2025, 5, 1, 20), 0);
      const h = equatorialToHorizontal(POLARIS.ra, POLARIS.dec, lat, lst);
      expect(Math.abs(h.altDeg - lat)).toBeLessThan(1);
    },
  );

  it('object on the meridian south of zenith has azimuth 180°', () => {
    const h = equatorialToHorizontal(100, 0, 40, 100);
    expect(h.azDeg).toBeCloseTo(180, 6);
    expect(h.altDeg).toBeCloseTo(50, 6);
  });

  it('maps to Three.js axes: N=−Z, E=+X, zenith=+Y', () => {
    const v = (alt: number, az: number) =>
      horizontalToVector({ altDeg: alt, azDeg: az }).map((n) => Math.round(n * 1e6) / 1e6);
    expect(v(0, 0)).toEqual([0, 0, -1]);
    expect(v(0, 90)).toEqual([1, 0, -0]);
    expect(v(90, 0)[1]).toBe(1);
  });
});

describe('sky matrix', () => {
  it('equals per-star transform for random stars', () => {
    const lat = 27.7172,
      lst = 123.4;
    const m = skyMatrix(lat, lst);
    for (const [ra, dec] of [
      [10, 20],
      [250, -45],
      [37.9, 89.2],
      [180, 0],
    ] as const) {
      const [x, y, z] = equatorialToUnitVector(ra, dec);
      const got = [0, 1, 2].map((r) => m[r]! * x + m[3 + r]! * y + m[6 + r]! * z);
      const want = horizontalToVector(equatorialToHorizontal(ra, dec, lat, lst));
      got.forEach((g, i) => expect(g).toBeCloseTo(want[i]!, 5));
    }
  });
});
