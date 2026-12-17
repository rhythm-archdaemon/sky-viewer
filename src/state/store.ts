import { liveClock, type ClockState } from '../time/clock';
import { DEFAULT_OBSERVER, type Observer } from './observer';

export interface AppState {
  observer: Observer;
  clock: ClockState;
  layers: Record<string, boolean>;
}

type Listener = (state: AppState, prev: AppState) => void;

/** Minimal single-source-of-truth store. No framework; subscribers re-render on demand. */
export function createStore(initial: AppState) {
  let state = initial;
  const listeners = new Set<Listener>();
  return {
    get: () => state,
    set(patch: Partial<AppState>) {
      const prev = state;
      state = { ...state, ...patch };
      listeners.forEach((l) => l(state, prev));
    },
    subscribe(l: Listener) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}

export const initialState = (): AppState => ({
  observer: DEFAULT_OBSERVER,
  clock: liveClock(),
  layers: {},
});

export type Store = ReturnType<typeof createStore>;
