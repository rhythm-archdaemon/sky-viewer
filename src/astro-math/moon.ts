import { Body, Equator, Illumination, Observer, SiderealTime } from 'astronomy-engine';
import { normalizeDeg } from './conventions';
import { brightLimbAngleDeg, parallacticAngleDeg } from './moon-geometry';

const MOON_RADIUS_KM = 1737.4;
const KM_PER_AU = 149_597_870.7;

export interface MoonState {
  /** Topocentric J2000 RA/Dec (degrees): goes through the same celestial matrix as the stars. */
  raDeg: number;
  decDeg: number;
  distKm: number;
  /** Apparent angular diameter, degrees (~0.49–0.57). */
  angularDiameterDeg: number;
  /** Illuminated fraction 0..1. */
  illuminatedFraction: number;
  /** Phase angle Sun–Moon–Earth, degrees (0 = full, 180 = new). */
  phaseAngleDeg: number;
  /** Sun J2000 RA/Dec (degrees), to aim the light. */
  sunRaDeg: number;
  sunDecDeg: number;
  /** Bright-limb position angle and parallactic angle (of date), degrees. */
  brightLimbDeg: number;
  parallacticDeg: number;
}

/** Topocentric Moon state (parallax up to ~1° included), per README "Moon". Cheap: main thread OK. */
export function computeMoonState(
  utcMs: number,
  latDeg: number,
  lonDeg: number,
  elevationM = 0,
): MoonState {
  const date = new Date(utcMs);
  const obs = new Observer(latDeg, lonDeg, elevationM);
  const moon = Equator(Body.Moon, date, obs, false, true);
  const sun = Equator(Body.Sun, date, obs, false, true);
  const moonOfDate = Equator(Body.Moon, date, obs, true, true);
  const sunOfDate = Equator(Body.Sun, date, obs, true, true);
  const illum = Illumination(Body.Moon, date);
  const distKm = moon.dist * KM_PER_AU;
  const lstDeg = normalizeDeg(SiderealTime(date) * 15 + lonDeg);
  return {
    raDeg: moon.ra * 15,
    decDeg: moon.dec,
    distKm,
    angularDiameterDeg: (2 * Math.asin(MOON_RADIUS_KM / distKm) * 180) / Math.PI,
    illuminatedFraction: illum.phase_fraction,
    phaseAngleDeg: illum.phase_angle,
    sunRaDeg: sun.ra * 15,
    sunDecDeg: sun.dec,
    brightLimbDeg: brightLimbAngleDeg(
      sunOfDate.ra * 15,
      sunOfDate.dec,
      moonOfDate.ra * 15,
      moonOfDate.dec,
    ),
    parallacticDeg: parallacticAngleDeg(lstDeg - moonOfDate.ra * 15, moonOfDate.dec, latDeg),
  };
}
