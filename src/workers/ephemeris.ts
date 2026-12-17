/// <reference lib="webworker" />
/**
 * Ephemeris worker. Never touches Three.js. Replies with typed arrays (transferable).
 * Results carry the request id so stale results never overwrite newer ones.
 */
import { Body, Equator, Observer as AeObserver } from 'astronomy-engine';

export interface EphemerisRequest {
  id: number;
  utcMs: number;
  latDeg: number;
  lonDeg: number;
  elevationM: number;
}

export interface EphemerisResponse {
  id: number;
  utcMs: number;
  /** [raDeg, decDeg, distAU] per body, in BODIES order. J2000, topocentric. */
  data: Float32Array;
}

export const BODIES = [
  Body.Sun,
  Body.Moon,
  Body.Mercury,
  Body.Venus,
  Body.Mars,
  Body.Jupiter,
  Body.Saturn,
] as const;

self.onmessage = (e: MessageEvent<EphemerisRequest>) => {
  const { id, utcMs, latDeg, lonDeg, elevationM } = e.data;
  const obs = new AeObserver(latDeg, lonDeg, elevationM);
  const date = new Date(utcMs);
  const data = new Float32Array(BODIES.length * 3);
  BODIES.forEach((body, i) => {
    const eq = Equator(body, date, obs, false, true);
    data.set([eq.ra * 15, eq.dec, eq.dist], i * 3);
  });
  const res: EphemerisResponse = { id, utcMs, data };
  (self as unknown as DedicatedWorkerGlobalScope).postMessage(res, [data.buffer]);
};
