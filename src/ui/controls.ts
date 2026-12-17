import { fetchCityPresets } from '../api/client';
import { CITY_PRESETS } from '../state/cities';
import type { Store } from '../state/store';
import { liveClock, SPEED_PRESETS } from '../time/clock';
import { localToUtcMs, utcMsToLocalInput } from '../time/zone';
import { parseCoordinate, requestGeolocation } from './location';

const speedLabel = (s: number) =>
  s === 1 ? '1×' : s === 3600 ? '1 h/s' : s === 86_400 ? '1 d/s' : `${s}×`;

const ZONES: string[] = (() => {
  try {
    return (Intl as unknown as { supportedValuesOf(k: string): string[] }).supportedValuesOf(
      'timeZone',
    );
  } catch {
    return [...new Set(CITY_PRESETS.map((c) => c.timeZone))];
  }
})();

/** Control bar: time (picker, Now, play/pause, speeds, steps) and location (city, GPS, manual). */
export function mountControls(root: HTMLElement, store: Store) {
  const zones = [...new Set([...ZONES, ...CITY_PRESETS.map((c) => c.timeZone)])].sort();
  const ensureZone = (z: string) => {
    if (!zones.includes(z)) {
      zones.push(z);
      root.querySelector<HTMLSelectElement>('[data-ref="tz"]')?.add(new Option(z, z));
    }
  };
  root.innerHTML = `
    <div class="sv-row">
      <input type="datetime-local" data-ref="time" aria-label="Date and time" />
      <span class="sv-zone" data-ref="zone"></span>
      <button type="button" data-ref="now" title="Reset to now (N)">Now</button>
      <button type="button" data-ref="back" title="Step back 1 hour ([)">−1h</button>
      <button type="button" data-ref="play" title="Play / pause (Space)">❚❚</button>
      <button type="button" data-ref="fwd" title="Step forward 1 hour (])">+1h</button>
      <select data-ref="speed" aria-label="Playback speed">
        ${SPEED_PRESETS.map((s) => `<option value="${s}">${speedLabel(s)}</option>`).join('')}
      </select>
    </div>
    <div class="sv-row">
      <select data-ref="city" aria-label="City preset"></select>
      <button type="button" data-ref="geo" title="Use my location">◎ My location</button>
      <input data-ref="lat" size="8" aria-label="Latitude (°N)" placeholder="lat" />
      <input data-ref="lon" size="8" aria-label="Longitude (°E)" placeholder="lon" />
      <select data-ref="tz" aria-label="Time zone">${zones.map((z) => `<option>${z}</option>`).join('')}</select>
      <span class="sv-status" data-ref="status" role="status"></span>
    </div>`;
  const $ = <T extends HTMLElement>(ref: string) => root.querySelector<T>(`[data-ref="${ref}"]`)!;
  const time = $<HTMLInputElement>('time'),
    zone = $<HTMLSpanElement>('zone'),
    play = $<HTMLButtonElement>('play');
  const speed = $<HTMLSelectElement>('speed'),
    city = $<HTMLSelectElement>('city'),
    status = $<HTMLSpanElement>('status');
  const lat = $<HTMLInputElement>('lat'),
    lon = $<HTMLInputElement>('lon'),
    tz = $<HTMLSelectElement>('tz');

  let presets = CITY_PRESETS as typeof CITY_PRESETS;
  const fillCities = () => {
    city.innerHTML =
      presets.map((c, i) => `<option value="${i}">${c.name}</option>`).join('') +
      '<option value="custom" hidden>Custom</option>';
  };
  fillCities();
  void fetchCityPresets().then((list) => {
    presets = list as typeof CITY_PRESETS;
    fillCities();
    render();
  });

  let statusTimer = 0;
  const say = (msg: string) => {
    status.textContent = msg;
    clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => (status.textContent = ''), 6000);
  };

  const setClock = (patch: Partial<ReturnType<Store['get']>['clock']>) =>
    store.set({ clock: { ...store.get().clock, ...patch } });
  const stepHours = (h: number) =>
    setClock({
      mode: store.get().clock.mode === 'live' ? 'paused' : store.get().clock.mode,
      simTimeMs: store.get().clock.simTimeMs + h * 3_600_000,
    });
  const togglePlay = () => {
    const c = store.get().clock;
    setClock({ mode: c.mode === 'paused' ? 'scrub' : 'paused' });
  };

  time.addEventListener('change', () => {
    if (!time.value) return;
    try {
      setClock({
        mode: 'paused',
        simTimeMs: localToUtcMs(time.value, store.get().observer.timeZone),
      });
    } catch (e) {
      say((e as Error).message);
    }
  });
  $('now').addEventListener('click', () => store.set({ clock: liveClock() }));
  $('back').addEventListener('click', () => stepHours(-1));
  $('fwd').addEventListener('click', () => stepHours(1));
  play.addEventListener('click', togglePlay);
  speed.addEventListener('change', () => {
    const s = Number(speed.value);
    const c = store.get().clock;
    setClock({
      speed: s,
      mode: s === 1 && c.mode === 'live' ? 'live' : c.mode === 'paused' ? 'paused' : 'scrub',
    });
  });

  city.addEventListener('change', () => {
    const c = presets[Number(city.value)];
    if (c)
      store.set({
        observer: {
          name: c.name,
          latDeg: c.latDeg,
          lonDeg: c.lonDeg,
          elevationM: c.elevationM,
          timeZone: c.timeZone,
        },
      });
  });
  $('geo').addEventListener('click', async () => {
    say('Locating…');
    const r = await requestGeolocation();
    if (r.ok) {
      store.set({ observer: r.observer });
      say('Using your location (kept on this device only)');
    } else say(r.message);
  });
  const applyManual = () => {
    const la = parseCoordinate(lat.value, 90),
      lo = parseCoordinate(lon.value, 180);
    if (la === null || lo === null)
      return say('Latitude must be −90…90 and longitude −180…180 (+E)');
    store.set({
      observer: {
        ...store.get().observer,
        name: 'Custom',
        latDeg: la,
        lonDeg: lo,
        timeZone: tz.value,
      },
    });
  };
  lat.addEventListener('change', applyManual);
  lon.addEventListener('change', applyManual);
  tz.addEventListener('change', () =>
    store.set({ observer: { ...store.get().observer, timeZone: tz.value } }),
  );

  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    if (e.code === 'Space') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'n') store.set({ clock: liveClock() });
    else if (e.key === '[') stepHours(-1);
    else if (e.key === ']') stepHours(1);
  });

  function render() {
    const { observer, clock } = store.get();
    if (document.activeElement !== time)
      time.value = utcMsToLocalInput(clock.simTimeMs, observer.timeZone);
    zone.textContent = `${observer.timeZone}${clock.mode === 'live' ? ' · live' : ''}`;
    play.textContent = clock.mode === 'paused' ? '▶' : '❚❚';
    if (document.activeElement !== speed) speed.value = String(clock.speed);
    const idx = presets.findIndex((c) => c.name === observer.name && c.latDeg === observer.latDeg);
    city.value = idx >= 0 ? String(idx) : 'custom';
    if (document.activeElement !== lat) lat.value = observer.latDeg.toFixed(4);
    if (document.activeElement !== lon) lon.value = observer.lonDeg.toFixed(4);
    ensureZone(observer.timeZone);
    if (document.activeElement !== tz) tz.value = observer.timeZone;
  }
  store.subscribe(render);
  render();
}
