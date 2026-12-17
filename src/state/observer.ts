export interface Observer {
  name: string;
  latDeg: number;
  /** +East. */
  lonDeg: number;
  elevationM: number;
  /** IANA zone, used only at the UI edge. */
  timeZone: string;
}

/** Fallback location so the sky renders immediately (Notion Phase 0 · 05). */
export const DEFAULT_OBSERVER: Observer = {
  name: 'Kathmandu',
  latDeg: 27.7172,
  lonDeg: 85.324,
  elevationM: 1400,
  timeZone: 'Asia/Kathmandu',
};
