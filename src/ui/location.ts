import type { Observer } from '../state/observer';

export type GeoResult = { ok: true; observer: Observer } | { ok: false; message: string };

/** Browser geolocation, never blocking the app (Notion Phase 0 · 05). Time zone = the browser's own. */
export function requestGeolocation(timeoutMs = 10_000): Promise<GeoResult> {
  if (!('geolocation' in navigator))
    return Promise.resolve({ ok: false, message: 'Geolocation not supported' });
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          ok: true,
          observer: {
            name: 'My location',
            latDeg: pos.coords.latitude,
            lonDeg: pos.coords.longitude,
            elevationM: pos.coords.altitude ?? 0,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
        }),
      (err) =>
        resolve({
          ok: false,
          message:
            err.code === err.PERMISSION_DENIED
              ? 'Location permission denied: using the selected city'
              : err.code === err.TIMEOUT
                ? 'Location timed out: using the selected city'
                : 'Location unavailable: using the selected city',
        }),
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 600_000 },
    );
  });
}

export function parseCoordinate(value: string, limit: number): number | null {
  const n = Number(value.trim());
  return Number.isFinite(n) && Math.abs(n) <= limit ? n : null;
}
