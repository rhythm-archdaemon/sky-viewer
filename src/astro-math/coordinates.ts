import { DEG, RAD, normalizeDeg } from './conventions';
import { mul3, precessionMatrix } from './precession';
import { getLocalSiderealTimeDeg } from './sidereal';

export interface Horizontal {
  /** Altitude above horizon, degrees. */
  altDeg: number;
  /** Azimuth, 0 = North, 90 = East, degrees. */
  azDeg: number;
}

/** Equatorial (RA/Dec, degrees) → horizontal for an observer, given Local Sidereal Time. */
export function equatorialToHorizontal(
  raDeg: number,
  decDeg: number,
  latDeg: number,
  lstDeg: number,
): Horizontal {
  const H = (lstDeg - raDeg) * DEG;
  const dec = decDeg * DEG;
  const lat = latDeg * DEG;
  const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(H);
  const alt = Math.asin(Math.min(1, Math.max(-1, sinAlt)));
  const y = -Math.sin(H) * Math.cos(dec);
  const x = Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(H);
  return { altDeg: alt * RAD, azDeg: normalizeDeg(Math.atan2(y, x) * RAD) };
}

/** Horizontal → unit vector in the Three.js observer frame (see conventions.ts). */
export function horizontalToVector(h: Horizontal): [x: number, y: number, z: number] {
  const alt = h.altDeg * DEG;
  const az = h.azDeg * DEG;
  return [Math.cos(alt) * Math.sin(az), Math.sin(alt), -Math.cos(alt) * Math.cos(az)];
}

/** RA/Dec (degrees, J2000) → fixed unit vector in the equatorial frame. Stored once per star. */
export function equatorialToUnitVector(raDeg: number, decDeg: number): [number, number, number] {
  const ra = raDeg * DEG;
  const dec = decDeg * DEG;
  return [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
}

/**
 * Column-major 3×3 rotation (as a 9-element array) mapping equatorial unit vectors into the
 * observer frame. This is the "one sky matrix" from the README core principle.
 */
export function skyMatrix(latDeg: number, lstDeg: number): Float32Array {
  const lat = latDeg * DEG;
  const lst = lstDeg * DEG;
  const sL = Math.sin(lat),
    cL = Math.cos(lat),
    sT = Math.sin(lst),
    cT = Math.cos(lst);
  // Rows derived from equatorialToHorizontal followed by horizontalToVector.
  const east = [-sT, cT, 0];
  const up = [cL * cT, cL * sT, sL];
  const north = [-sL * cT, -sL * sT, cL];
  // world = (x: east, y: up, z: -north)
  const m = new Float32Array(9);
  for (let c = 0; c < 3; c++) {
    m[c * 3 + 0] = east[c]!;
    m[c * 3 + 1] = up[c]!;
    m[c * 3 + 2] = -north[c]!;
  }
  return m;
}

/**
 * Full celestial-frame matrix: J2000 unit vectors → observer frame at (lat, lon, time).
 * = skyMatrix(of-date) · precession. This is what the renderer applies to the celestial group.
 */
export function celestialMatrix(latDeg: number, lonDeg: number, utcMs: number): Float32Array {
  return mul3(skyMatrix(latDeg, getLocalSiderealTimeDeg(utcMs, lonDeg)), precessionMatrix(utcMs));
}
