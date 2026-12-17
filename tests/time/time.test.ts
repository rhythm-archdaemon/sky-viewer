import { describe, expect, it } from 'vitest';
import { advanceSimTime, MAX_FRAME_DELTA_SEC } from '../../src/time/clock';
import { localToUtcMs } from '../../src/time/zone';

describe('local → UTC', () => {
  it('handles Nepal +05:45', () => {
    expect(localToUtcMs('2025-01-01T05:45', 'Asia/Kathmandu')).toBe(Date.UTC(2025, 0, 1, 0, 0));
  });
  it('handles DST in New York (EDT vs EST)', () => {
    expect(localToUtcMs('2025-07-01T12:00', 'America/New_York')).toBe(Date.UTC(2025, 6, 1, 16));
    expect(localToUtcMs('2025-01-01T12:00', 'America/New_York')).toBe(Date.UTC(2025, 0, 1, 17));
  });
});

describe('sim clock', () => {
  it('paused does not move', () => {
    const s = { mode: 'paused' as const, simTimeMs: 0, speed: 1 };
    expect(advanceSimTime(s, 10)).toBe(s);
  });
  it('clamps large frame deltas (backgrounded tab)', () => {
    const s = advanceSimTime({ mode: 'scrub', simTimeMs: 0, speed: 3600 }, 60);
    expect(s.simTimeMs).toBe(MAX_FRAME_DELTA_SEC * 3600 * 1000);
  });
});
