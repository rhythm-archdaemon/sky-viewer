import { CITY_PRESETS } from '../state/cities';
import type { Observer } from '../state/observer';

/**
 * Optional backend (server/). The client must never block on it: every call has a timeout
 * and a bundled fallback.
 */
/** Set VITE_API_BASE (e.g. "/api" in dev with `npm run server:dev`) to enable; unset = bundled data only. */
const BASE = import.meta.env.VITE_API_BASE;

export async function fetchCityPresets(timeoutMs = 2000): Promise<Observer[]> {
  if (!BASE) return CITY_PRESETS;
  try {
    const res = await fetch(`${BASE}/v1/locations`, { signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) throw new Error(String(res.status));
    const list = (await res.json()) as Observer[];
    return list.length ? list : CITY_PRESETS;
  } catch {
    return CITY_PRESETS;
  }
}
