import {
  AmbientLight,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
} from 'three';
import { equatorialToUnitVector } from '../astro-math/coordinates';
import type { MoonState } from '../astro-math/moon';
import { SKY_RADIUS } from './horizon';

const MOON_DISTANCE = SKY_RADIUS * 0.9;

/**
 * Lit Moon mesh in the celestial frame. Lit by a directional light from the Sun's direction in the
 * same frame, so phase, terminator and the bright-limb tilt for the observer all follow from the
 * geometry (no hand-drawn phase). Drawn at true angular size unless `enlarge` > 1 (non-physical).
 */
export function createMoon() {
  const group = new Group();
  group.name = 'moon';
  const material = new MeshStandardMaterial({ color: 0xd9d6cc, roughness: 1, metalness: 0 });
  const mesh = new Mesh(new SphereGeometry(1, 64, 32), material);
  mesh.renderOrder = 1;
  const sun = new DirectionalLight(0xffffff, 3.2);
  sun.target = mesh;
  // Faint fill so the dark limb isn't pure black (stand-in for earthshine, Phase 3).
  const fill = new AmbientLight(0x8090b0, 0.04);
  group.add(mesh, sun, sun.target, fill);

  let enlarge = 1;
  let last: MoonState | null = null;

  const apply = () => {
    if (!last) return;
    const [x, y, z] = equatorialToUnitVector(last.raDeg, last.decDeg);
    mesh.position.set(x * MOON_DISTANCE, y * MOON_DISTANCE, z * MOON_DISTANCE);
    const r = MOON_DISTANCE * Math.tan(((last.angularDiameterDeg / 2) * Math.PI) / 180) * enlarge;
    mesh.scale.setScalar(r);
    const [sx, sy, sz] = equatorialToUnitVector(last.sunRaDeg, last.sunDecDeg);
    // Sun is effectively at infinity: put the light far along the Sun direction from the Moon.
    sun.position.set(
      mesh.position.x + sx * 1e5,
      mesh.position.y + sy * 1e5,
      mesh.position.z + sz * 1e5,
    );
  };

  return {
    object: group,
    update(state: MoonState) {
      last = state;
      apply();
    },
    setEnlarge(factor: number) {
      enlarge = factor;
      apply();
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
