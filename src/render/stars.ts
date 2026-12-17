import {
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  ShaderMaterial,
  AdditiveBlending,
} from 'three';
import { FLOATS_PER_STAR, type DecodedCatalog } from '../catalog/format';
import { bvToRgb } from '../catalog/star-style';
import { DEG } from '../astro-math/conventions';
import { SKY_RADIUS } from './horizon';

const MAS_TO_RAD = DEG / 3_600_000;

const vertex = /* glsl */ `
  attribute vec2 aRaDec;   // radians, J2000
  attribute vec2 aPm;      // rad/yr: (mu_ra * cos dec, mu_dec)
  attribute float aMag;
  attribute vec3 aColor;
  uniform float uYears;    // years since J2000 (epoch uniform for proper motion)
  uniform float uLimit;    // faintest magnitude in the tier
  uniform float uZoom;     // 60 / fov
  uniform float uPixelRatio;
  uniform float uRadius;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float dec = aRaDec.y + aPm.y * uYears;
    float ra = aRaDec.x + aPm.x * uYears / max(cos(aRaDec.y), 1e-3);
    vec3 p = vec3(cos(dec) * cos(ra), cos(dec) * sin(ra), sin(dec)) * uRadius;
    // Relative flux vs. the limit star; size ~ sqrt(flux) keeps bright stars from becoming blobs.
    float flux = pow(10.0, 0.4 * (uLimit - aMag));
    float zoom = sqrt(uZoom);
    gl_PointSize = clamp(2.2 * pow(flux, 0.3) * zoom, 2.2, 24.0) * uPixelRatio;
    vAlpha = clamp(0.4 + 0.15 * log2(flux + 1.0), 0.4, 1.0);
    vColor = aColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    // Solid core + soft glow so even 2 px points read clearly.
    float a = (1.0 - smoothstep(0.25, 1.0, d) + 0.5 * exp(-d * d * 10.0)) * vAlpha;
    a = min(a, 1.0);
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * a, a);
  }`;

/** One draw call for the whole catalog. Positions never change; only uniforms and the parent matrix do. */
export function createStars(cat: DecodedCatalog & { maxMag: number }) {
  const n = cat.count;
  const raDec = new Float32Array(n * 2);
  const pm = new Float32Array(n * 2);
  const mag = new Float32Array(n);
  const color = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const o = i * FLOATS_PER_STAR;
    const d = cat.data;
    raDec[i * 2] = d[o]! * DEG;
    raDec[i * 2 + 1] = d[o + 1]! * DEG;
    mag[i] = d[o + 2]!;
    color.set(bvToRgb(d[o + 3]!), i * 3);
    pm[i * 2] = d[o + 4]! * MAS_TO_RAD;
    pm[i * 2 + 1] = d[o + 5]! * MAS_TO_RAD;
  }
  const geo = new BufferGeometry();
  geo.setAttribute('aRaDec', new Float32BufferAttribute(raDec, 2));
  geo.setAttribute('aPm', new Float32BufferAttribute(pm, 2));
  geo.setAttribute('aMag', new Float32BufferAttribute(mag, 1));
  geo.setAttribute('aColor', new Float32BufferAttribute(color, 3));
  // Dummy position attribute (required by three) + manual bounds: stars fill the whole sphere.
  geo.setAttribute('position', new Float32BufferAttribute(new Float32Array(n * 3), 3));
  geo.boundingSphere = null;
  const material = new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uYears: { value: 0 },
      uLimit: { value: cat.maxMag },
      uZoom: { value: 1 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uRadius: { value: SKY_RADIUS * 0.98 },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geo, material);
  points.name = 'stars';
  points.frustumCulled = false;
  points.renderOrder = 0;
  return {
    object: points,
    setEpoch(utcMs: number) {
      material.uniforms.uYears!.value = (utcMs - Date.UTC(2000, 0, 1, 12)) / (365.25 * 86_400_000);
    },
    setFov(fov: number) {
      material.uniforms.uZoom!.value = 60 / fov;
    },
    dispose() {
      geo.dispose();
      material.dispose();
    },
  };
}
