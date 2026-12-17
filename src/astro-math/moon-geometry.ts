import { DEG, RAD, normalizeDeg } from './conventions';

/**
 * Parallactic angle q (degrees): angle between the direction to the zenith and to the
 * celestial pole at the object. Used to tilt the Moon's disc for the observer.
 */
export function parallacticAngleDeg(hourAngleDeg: number, decDeg: number, latDeg: number): number {
  const H = hourAngleDeg * DEG,
    d = decDeg * DEG,
    p = latDeg * DEG;
  return Math.atan2(Math.sin(H), Math.tan(p) * Math.cos(d) - Math.sin(d) * Math.cos(H)) * RAD;
}

/** Position angle of the Moon's bright limb (Meeus 48.5), degrees from celestial north via east. */
export function brightLimbAngleDeg(
  sunRaDeg: number,
  sunDecDeg: number,
  moonRaDeg: number,
  moonDecDeg: number,
): number {
  const a0 = sunRaDeg * DEG,
    d0 = sunDecDeg * DEG,
    a = moonRaDeg * DEG,
    d = moonDecDeg * DEG;
  const y = Math.cos(d0) * Math.sin(a0 - a);
  const x = Math.sin(d0) * Math.cos(d) - Math.cos(d0) * Math.sin(d) * Math.cos(a0 - a);
  return normalizeDeg(Math.atan2(y, x) * RAD);
}
