import { AstroTime, Rotation_EQJ_EQD } from 'astronomy-engine';

/** 3×3 column-major multiply: returns a·b. */
export function mul3(a: ArrayLike<number>, b: ArrayLike<number>): Float32Array {
  const out = new Float32Array(9);
  for (let c = 0; c < 3; c++)
    for (let r = 0; r < 3; r++) {
      let s = 0;
      for (let k = 0; k < 3; k++) s += a[k * 3 + r]! * b[c * 3 + k]!;
      out[c * 3 + r] = s;
    }
  return out;
}

/**
 * Precession + nutation: J2000 equatorial → true equator/equinox of date, column-major.
 * Without it, time travel drifts ~1.4° per century.
 */
export function precessionMatrix(utcMs: number): Float32Array {
  const { rot } = Rotation_EQJ_EQD(new AstroTime(new Date(utcMs)));
  // astronomy-engine applies x' = Σ rot[k][r]·v[k], i.e. rot[col][row] — already column-major.
  const m = new Float32Array(9);
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) m[c * 3 + r] = rot[c]![r]!;
  return m;
}
