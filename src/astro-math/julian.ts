/** Julian Date of the J2000.0 epoch (2000-01-01 12:00 TT ≈ UTC for our tolerance). */
export const JD_J2000 = 2451545.0;
const MS_PER_DAY = 86_400_000;
const JD_UNIX_EPOCH = 2440587.5;

export const julianDate = (utcMs: number): number => utcMs / MS_PER_DAY + JD_UNIX_EPOCH;

/** Julian centuries since J2000. */
export const julianCenturies = (utcMs: number): number => (julianDate(utcMs) - JD_J2000) / 36525;
