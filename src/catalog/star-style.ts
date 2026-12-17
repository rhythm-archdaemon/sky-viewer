/** Pure star-styling functions (no Three.js) so they can be unit-tested. */

/** B−V colour index → effective temperature (Ballesteros 2012). */
export function bvToKelvin(bv: number): number {
  const c = Math.min(Math.max(bv, -0.4), 2.0);
  return 4600 * (1 / (0.92 * c + 1.7) + 1 / (0.92 * c + 0.62));
}

/** Blackbody temperature → linear-ish RGB in 0..1 (Helland approximation), softened toward white. */
export function kelvinToRgb(k: number, saturation = 0.55): [number, number, number] {
  const t = k / 100;
  const r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const g =
    t <= 66
      ? 99.4708025861 * Math.log(t) - 161.1195681661
      : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const clamp = (v: number) => Math.min(Math.max(v, 0), 255) / 255;
  const mix = (v: number) => 1 - saturation + saturation * clamp(v);
  return [mix(r), mix(g), mix(b)];
}

export const bvToRgb = (bv: number) => kelvinToRgb(bvToKelvin(bv));
