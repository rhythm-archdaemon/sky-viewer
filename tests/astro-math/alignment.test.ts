/**
 * Alignment checks (README verification target "known stars within ~1° at ≥3 locations/times").
 * Reference: astronomy-engine's independent Horizon() pipeline (validated by its author against
 * JPL Horizons/NOVAS). Ours: J2000 unit vector → celestialMatrix (precession + LST + lat).
 */
import { describe, expect, it } from 'vitest';
import { AstroTime, Body, DefineStar, Equator, Horizon, Observer } from 'astronomy-engine';
import { celestialMatrix, computeMoonState, equatorialToUnitVector } from '../../src/astro-math';

const STARS = {
  Sirius: { ra: 101.28716, dec: -16.71612 },
  Vega: { ra: 279.23474, dec: 38.78369 },
  Polaris: { ra: 37.95456, dec: 89.26411 },
  Canopus: { ra: 95.98796, dec: -52.69566 },
  Betelgeuse: { ra: 88.79294, dec: 7.40706 },
};

const CASES = [
  { name: 'Kathmandu now-ish', lat: 27.7172, lon: 85.324, t: Date.UTC(2026, 11, 17, 16, 0) },
  { name: 'London 2000', lat: 51.5074, lon: -0.1278, t: Date.UTC(2000, 0, 1, 23, 0) },
  { name: 'Sydney 2035', lat: -33.8688, lon: 151.2093, t: Date.UTC(2035, 5, 21, 12, 0) },
  {
    name: 'Reykjavík 1900 (time travel)',
    lat: 64.1466,
    lon: -21.9426,
    t: Date.UTC(1900, 2, 1, 2, 0),
  },
  { name: 'Quito 2100 (time travel)', lat: -0.1807, lon: -78.4678, t: Date.UTC(2100, 8, 1, 4, 0) },
];

/** Angular separation in degrees between two unit vectors. */
const sepDeg = (a: number[], b: number[]) =>
  (Math.acos(Math.min(1, a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!)) * 180) / Math.PI;

/** Observer-frame unit vector from alt/az (N = −Z, E = +X, up = +Y). */
const fromAltAz = (alt: number, az: number) => {
  const r = Math.PI / 180;
  return [
    Math.cos(alt * r) * Math.sin(az * r),
    Math.sin(alt * r),
    -Math.cos(alt * r) * Math.cos(az * r),
  ];
};

const applyMatrix = (m: Float32Array, v: number[]) =>
  [0, 1, 2].map((r) => m[r]! * v[0]! + m[3 + r]! * v[1]! + m[6 + r]! * v[2]!);

describe.each(CASES)('$name', ({ lat, lon, t }) => {
  const m = celestialMatrix(lat, lon, t);
  const obs = new Observer(lat, lon, 0);
  const time = new AstroTime(new Date(t));

  it.each(Object.entries(STARS))('%s within 0.05° of reference', (_name, s) => {
    DefineStar(Body.Star1, s.ra / 15, s.dec, 1000);
    const eq = Equator(Body.Star1, time, obs, true, false);
    const ref = Horizon(time, obs, eq.ra, eq.dec);
    const ours = applyMatrix(m, equatorialToUnitVector(s.ra, s.dec));
    expect(sepDeg(ours, fromAltAz(ref.altitude, ref.azimuth))).toBeLessThan(0.05);
  });

  it('Polaris altitude ≈ latitude (±1° today; precession puts it ~1.2° off the pole in 1900)', () => {
    const v = applyMatrix(m, equatorialToUnitVector(STARS.Polaris.ra, STARS.Polaris.dec));
    const tol = new Date(t).getUTCFullYear() < 1950 ? 1.3 : 1;
    expect(Math.abs((Math.asin(v[1]!) * 180) / Math.PI - lat)).toBeLessThan(tol);
  });

  it('Moon (topocentric) within 0.05° of reference; size in physical range', () => {
    const state = computeMoonState(t, lat, lon, 0);
    const eq = Equator(Body.Moon, time, obs, true, true);
    const ref = Horizon(time, obs, eq.ra, eq.dec);
    const ours = applyMatrix(m, equatorialToUnitVector(state.raDeg, state.decDeg));
    expect(sepDeg(ours, fromAltAz(ref.altitude, ref.azimuth))).toBeLessThan(0.05);
    expect(state.angularDiameterDeg).toBeGreaterThan(0.48);
    expect(state.angularDiameterDeg).toBeLessThan(0.58);
  });
});

describe('Moon phase', () => {
  it('full Moon 2025-03-14 06:55 UTC (total lunar eclipse) is ~100% lit', () => {
    expect(
      computeMoonState(Date.UTC(2025, 2, 14, 6, 55), 0, 0).illuminatedFraction,
    ).toBeGreaterThan(0.99);
  });
  it('new Moon 2025-03-29 10:58 UTC (partial solar eclipse) is ~0% lit', () => {
    expect(computeMoonState(Date.UTC(2025, 2, 29, 10, 58), 0, 0).illuminatedFraction).toBeLessThan(
      0.01,
    );
  });
  it('waxing Moon has its bright limb toward the west (PA ~ 270°± 90)', () => {
    // First quarter 2025-04-05: Sun is west of the Moon, so bright limb PA is between 180° and 360°.
    const pa = computeMoonState(Date.UTC(2025, 3, 5, 2, 15), 27.7, 85.3).brightLimbDeg;
    expect(pa).toBeGreaterThan(180);
    expect(pa).toBeLessThan(360);
  });
});
