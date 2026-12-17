import { normalizeDeg } from './conventions';
import { JD_J2000, julianDate, julianCenturies } from './julian';

/** Greenwich Mean Sidereal Time in degrees (IAU 1982 / Meeus 12.4). */
export function getGreenwichSiderealTimeDeg(utcMs: number): number {
  const d = julianDate(utcMs) - JD_J2000;
  const t = julianCenturies(utcMs);
  return normalizeDeg(
    280.46061837 + 360.98564736629 * d + 0.000387933 * t * t - (t * t * t) / 38710000,
  );
}

/** Local Mean Sidereal Time in degrees. Longitude is +East. */
export function getLocalSiderealTimeDeg(utcMs: number, longitudeDeg: number): number {
  return normalizeDeg(getGreenwichSiderealTimeDeg(utcMs) + longitudeDeg);
}
