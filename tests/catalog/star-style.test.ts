import { describe, expect, it } from 'vitest';
import { bvToKelvin, bvToRgb } from '../../src/catalog/star-style';

describe('star colour', () => {
  it('maps B−V to plausible temperatures', () => {
    expect(bvToKelvin(0.65)).toBeGreaterThan(5500); // Sun ≈ 5800 K
    expect(bvToKelvin(0.65)).toBeLessThan(6100);
    expect(bvToKelvin(-0.3)).toBeGreaterThan(15000); // hot blue
    expect(bvToKelvin(1.85)).toBeLessThan(3700); // Betelgeuse-like
  });
  it('blue stars are bluer than red stars', () => {
    const [rb, , bb] = bvToRgb(-0.2);
    const [rr, , br] = bvToRgb(1.8);
    expect(bb).toBeGreaterThan(rb);
    expect(rr).toBeGreaterThan(br);
  });
  it('stays in 0..1', () => {
    for (let bv = -0.5; bv <= 2.5; bv += 0.1) {
      for (const c of bvToRgb(bv)) {
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThanOrEqual(1);
      }
    }
  });
});
