/** Simulation clock, decoupled from wall time (Notion Phase 0 · 04). UTC ms only. */
export type ClockMode = 'live' | 'paused' | 'scrub';

export interface ClockState {
  mode: ClockMode;
  simTimeMs: number;
  /** Simulated seconds per real second. 1 = real time. */
  speed: number;
}

/** Max real delta applied per frame, so a backgrounded tab doesn't cause a huge jump. */
export const MAX_FRAME_DELTA_SEC = 0.25;

export const SPEED_PRESETS = [1, 10, 100, 1000, 3600, 86_400] as const;

export const liveClock = (now = Date.now()): ClockState => ({
  mode: 'live',
  simTimeMs: now,
  speed: 1,
});

export function advanceSimTime(
  state: ClockState,
  realDeltaSec: number,
  now = Date.now(),
): ClockState {
  if (state.mode === 'paused') return state;
  if (state.mode === 'live' && state.speed === 1) return { ...state, simTimeMs: now };
  const dt = Math.min(Math.max(realDeltaSec, 0), MAX_FRAME_DELTA_SEC);
  return { ...state, simTimeMs: state.simTimeMs + dt * state.speed * 1000 };
}
