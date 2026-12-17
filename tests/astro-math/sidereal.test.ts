import { describe, expect, it } from 'vitest';
import { getGreenwichSiderealTimeDeg, getLocalSiderealTimeDeg } from '../../src/astro-math';

describe('sidereal time', () => {
  it('matches Meeus example 12.a (1987-04-10 0h UT → 13h10m46.3668s)', () => {
    const gmst = getGreenwichSiderealTimeDeg(Date.UTC(1987, 3, 10));
    expect(gmst).toBeCloseTo((13 + 10 / 60 + 46.3668 / 3600) * 15, 3);
  });

  it('adds east longitude', () => {
    const t = Date.UTC(2024, 0, 1, 12);
    expect(getLocalSiderealTimeDeg(t, 85.324)).toBeCloseTo(
      (getGreenwichSiderealTimeDeg(t) + 85.324) % 360,
      9,
    );
  });
});
