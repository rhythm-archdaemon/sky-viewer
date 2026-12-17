import './styles.css';
import { celestialMatrix, computeMoonState } from './astro-math';
import { loadCatalog } from './catalog/loader';
import { createMoon } from './render/moon';
import { createSkyScene } from './render/scene';
import { createStars } from './render/stars';
import { createStore, initialState } from './state/store';
import { advanceSimTime } from './time/clock';
import { mountControls } from './ui/controls';

const params = new URLSearchParams(location.search);
const bench = params.has('bench');

const store = createStore(initialState());
const sky = createSkyScene(document.getElementById('sky')!, { bench });
mountControls(document.getElementById('controls')!, store);

// ?look=az,alt[,fov] aims the camera (degrees; az 0 = N, 90 = E). Handy for checks and links.
const look = params.get('look')?.split(',').map(Number);
if (look && look.length >= 2 && look.every(Number.isFinite))
  sky.lookAt(look[0]!, look[1]!, look[2]);

const moon = createMoon();
if (params.has('bigmoon')) moon.setEnlarge(4); // non-physical, for inspection
sky.celestial.add(moon.object);

let stars: ReturnType<typeof createStars> | null = null;

/**
 * Observer/time change → one matrix for the whole celestial sphere + cheap Moon update.
 * Stars are never recomputed; proper motion is an epoch uniform in the shader.
 */
const applySky = () => {
  const { observer, clock } = store.get();
  const t = clock.simTimeMs;
  sky.setCelestialMatrix(celestialMatrix(observer.latDeg, observer.lonDeg, t));
  moon.update(computeMoonState(t, observer.latDeg, observer.lonDeg, observer.elevationM));
  stars?.setEpoch(t);
};
store.subscribe(applySky);
applySky();

loadCatalog()
  .then((cat) => {
    stars = createStars(cat);
    sky.celestial.add(stars.object);
    sky.onFov((fov) => stars?.setFov(fov));
    applySky();
    document.getElementById('credits')!.textContent =
      `${cat.count.toLocaleString()} stars · ${cat.source}`;
  })
  .catch((e) => console.error('Catalog failed to load', e));

// Clock: live 1× only needs ~1 Hz updates (keeps idle rendering on demand); playback ticks per frame.
let acc = 0;
sky.onTick((dt) => {
  const c = store.get().clock;
  if (c.mode === 'paused') return;
  acc += dt;
  const realtime = c.mode === 'live' && c.speed === 1;
  if (realtime && acc < 1) return;
  store.set({ clock: advanceSimTime(c, realtime ? acc : dt) });
  acc = 0;
});

if (bench) {
  // ?bench renders every frame; read window.__svBench() after ~10 s.
  (window as unknown as { __svBench: () => unknown }).__svBench = () => ({
    ...sky.stats(),
    stars: stars ? (stars.object.geometry.getAttribute('aMag').count as number) : 0,
    pixelRatio: sky.renderer.getPixelRatio(),
    size: [sky.renderer.domElement.width, sky.renderer.domElement.height],
    gpu: (() => {
      const gl = sky.renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
    })(),
  });
}
