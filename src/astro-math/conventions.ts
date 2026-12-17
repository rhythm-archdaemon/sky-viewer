/**
 * Coordinate conventions — the single source of truth (Notion Phase 0 · 03).
 * Every module that handles angles or axes must follow these.
 *
 * Units      : degrees at module boundaries; radians only inside math helpers.
 * RA         : stored in DEGREES (0–360). HYG gives hours → multiply by 15 at build time.
 * Longitude  : +East, −West. Latitude: +North.
 * Azimuth    : 0° = North, 90° = East (clockwise seen from above).
 * Time       : UTC instants (ms since epoch) everywhere except the UI edge.
 * Catalog    : J2000 equatorial frame.
 *
 * Three.js world axes (observer frame, right-handed):
 *   +Y = Zenith, −Y = Nadir, −Z = North, +X = East, +Z = South, −X = West.
 */
export const DEG = Math.PI / 180;
export const RAD = 180 / Math.PI;

export const normalizeDeg = (deg: number): number => ((deg % 360) + 360) % 360;
