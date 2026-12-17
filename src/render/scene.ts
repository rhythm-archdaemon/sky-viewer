import { Group, Matrix4, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer } from 'three';
import { LookControls } from './camera';
import { createHorizon, SKY_RADIUS } from './horizon';

export interface FrameStats {
  fps: number;
  avgMs: number;
  p95Ms: number;
  frames: number;
}

/**
 * Owns the renderer, the two frames (celestial / observer) and the render loop.
 * Render order: stars (0) → Moon (1) → ground (10) → horizon strip (11) → ring/labels (12–13).
 */
export function createSkyScene(container: HTMLElement, opts: { bench?: boolean } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x05060c);
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(60, 1, 0.1, SKY_RADIUS * 2);

  /** Celestial frame: stars, bodies. Its matrix is the full celestial matrix; nothing else moves. */
  const celestial = new Group();
  celestial.name = 'celestial';
  celestial.matrixAutoUpdate = false;
  /** Observer frame: horizon, cardinals. Fixed. */
  const observer = new Group();
  observer.name = 'observer';
  scene.add(celestial, observer);

  let dirty = true;
  const invalidate = () => (dirty = true);
  observer.add(createHorizon(invalidate));
  const fovListeners = new Set<(fov: number) => void>();
  let lastFov = camera.fov;
  const controls = new LookControls(camera, renderer.domElement, invalidate);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
    invalidate();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // Frame-time sampling (bench mode renders every frame instead of on demand).
  const samples: number[] = [];
  let lastT = performance.now();
  const m4 = new Matrix4();
  const tickers = new Set<(dt: number) => void>();

  renderer.setAnimationLoop(() => {
    const now = performance.now();
    const frameMs = now - lastT;
    samples.push(frameMs);
    if (samples.length > 600) samples.shift();
    lastT = now;
    const dt = Math.min(frameMs / 1000, 0.25);
    tickers.forEach((t) => t(dt));
    if (controls.update(dt)) dirty = true;
    if (camera.fov !== lastFov) {
      lastFov = camera.fov;
      fovListeners.forEach((l) => l(lastFov));
    }
    if (!dirty && !opts.bench) return; // render on demand when idle
    renderer.render(scene, camera);
    dirty = false;
  });

  return {
    /** Apply a 3×3 column-major matrix (J2000 → observer frame) from astro-math. */
    setCelestialMatrix(m: Float32Array) {
      m4.set(m[0]!, m[3]!, m[6]!, 0, m[1]!, m[4]!, m[7]!, 0, m[2]!, m[5]!, m[8]!, 0, 0, 0, 0, 1);
      celestial.matrix.copy(m4);
      celestial.matrixWorldNeedsUpdate = true;
      invalidate();
    },
    lookAt: (azDeg: number, altDeg: number, fovDeg?: number) =>
      controls.lookAt(azDeg, altDeg, fovDeg),
    onFov(l: (fov: number) => void) {
      fovListeners.add(l);
      l(camera.fov);
    },
    onTick(t: (dt: number) => void) {
      tickers.add(t);
    },
    stats(): FrameStats {
      const s = [...samples].sort((a, b) => a - b);
      const avg = s.reduce((a, b) => a + b, 0) / Math.max(s.length, 1);
      return {
        fps: 1000 / avg,
        avgMs: avg,
        p95Ms: s[Math.floor(s.length * 0.95)] ?? 0,
        frames: s.length,
      };
    },
    renderer,
    celestial,
    observer,
    invalidate,
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
