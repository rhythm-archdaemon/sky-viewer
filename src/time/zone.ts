import { DateTime } from 'luxon';

/** Convert a wall-clock local time in an IANA zone to a UTC instant (handles DST and +05:45). */
export function localToUtcMs(isoLocal: string, zone: string): number {
  const dt = DateTime.fromISO(isoLocal, { zone });
  if (!dt.isValid)
    throw new Error(`Invalid local time "${isoLocal}" in ${zone}: ${dt.invalidReason}`);
  return dt.toMillis();
}

/** Format a UTC instant as local wall time (yyyy-MM-ddTHH:mm) for <input type="datetime-local">. */
export const utcMsToLocalInput = (utcMs: number, zone: string): string =>
  DateTime.fromMillis(utcMs, { zone }).toFormat("yyyy-MM-dd'T'HH:mm");
