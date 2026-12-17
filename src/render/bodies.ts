/** Shared body-state handling for Sun/planets. Keeps the last known result if a new one is late. */
export interface BodyState {
  id: number;
  utcMs: number;
  data: Float32Array;
}

export function createBodyStateBuffer() {
  let latest: BodyState | null = null;
  return {
    /** Accept only results newer than the current one (stale-result guard). */
    accept(next: BodyState): boolean {
      if (latest && next.id <= latest.id) return false;
      latest = next;
      return true;
    },
    get: () => latest,
  };
}
