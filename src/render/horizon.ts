import {
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  SRGBColorSpace,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TextureLoader,
} from 'three';

export const SKY_RADIUS = 1000;
const STRIP_RADIUS = SKY_RADIUS * 0.8;
const DEG = Math.PI / 180;

interface HorizonEntry {
  id: string;
  file: string;
  elevTopDeg: number;
  elevBottomDeg: number;
}

/**
 * Observer-frame horizon layer (fixed to the viewer): opaque ground below elevation 0, the
 * 360° horizon strip (Blender art via tools/texture-build), the horizon ring and N/E/S/W labels.
 * All drawn after the sky with depth testing off, so they cover anything below the horizon.
 */
export function createHorizon(onLoaded: () => void = () => {}): Group {
  const group = new Group();
  group.name = 'horizon';

  const ground = new Mesh(
    new SphereGeometry(STRIP_RADIUS * 1.02, 64, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    new MeshBasicMaterial({
      color: 0x06070d,
      side: DoubleSide,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  ground.renderOrder = 10;
  group.add(ground);

  const pts: number[] = [];
  for (let i = 0; i < 360; i++)
    pts.push(Math.sin(i * DEG) * STRIP_RADIUS, 0, -Math.cos(i * DEG) * STRIP_RADIUS);
  const ring = new LineLoop(
    new BufferGeometry().setAttribute('position', new Float32BufferAttribute(pts, 3)),
    new LineBasicMaterial({ color: 0x4a5a7a, transparent: true, opacity: 0.45, depthTest: false }),
  );
  ring.renderOrder = 12;
  group.add(ring);

  // Azimuth convention: 0° = North (−Z), 90° = East (+X).
  (
    [
      ['N', 0],
      ['E', 90],
      ['S', 180],
      ['W', 270],
    ] as const
  ).forEach(([label, az]) => {
    const s = labelSprite(label);
    s.position.set(
      Math.sin(az * DEG) * STRIP_RADIUS * 0.95,
      STRIP_RADIUS * 0.02,
      -Math.cos(az * DEG) * STRIP_RADIUS * 0.95,
    );
    group.add(s);
  });

  void loadStrip(group, onLoaded);
  return group;
}

async function loadStrip(group: Group, onLoaded: () => void) {
  const base = `${import.meta.env.BASE_URL}textures/horizon/`;
  try {
    const m = (await (await fetch(`${base}manifest.json`)).json()) as {
      default: string | null;
      horizons: HorizonEntry[];
    };
    const entry = m.horizons.find((h) => h.id === m.default);
    if (!entry) return;
    const tex = await new TextureLoader().loadAsync(base + entry.file);
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = 4;
    const strip = new Mesh(
      stripGeometry(entry.elevBottomDeg, entry.elevTopDeg),
      new MeshBasicMaterial({
        map: tex,
        transparent: true,
        side: DoubleSide,
        depthTest: false,
        depthWrite: false,
      }),
    );
    strip.name = `horizon-strip:${entry.id}`;
    strip.renderOrder = 11;
    group.add(strip);
    onLoaded();
  } catch {
    // No strip: ground + ring still give a horizon. Never block the sky on art.
  }
}

/** Cylinder whose texture v is linear in elevation, u = 0 at North increasing eastward. */
export function stripGeometry(
  bottomDeg: number,
  topDeg: number,
  segments = 256,
  rows = 18,
): BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const elev = bottomDeg + ((topDeg - bottomDeg) * j) / rows;
    const y = Math.tan(elev * DEG) * STRIP_RADIUS;
    for (let i = 0; i <= segments; i++) {
      const az = (i / segments) * Math.PI * 2;
      pos.push(Math.sin(az) * STRIP_RADIUS, y, -Math.cos(az) * STRIP_RADIUS);
      uv.push(i / segments, j / rows);
    }
  }
  const w = segments + 1;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < segments; i++) {
      const a = j * w + i,
        b = a + 1,
        c = a + w,
        d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

function labelSprite(text: string): Sprite {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = '#c9d4ff';
  g.font = '300 40px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 32, 32);
  const s = new Sprite(
    new SpriteMaterial({
      map: new CanvasTexture(c),
      depthTest: false,
      depthWrite: false,
      transparent: true,
    }),
  );
  s.renderOrder = 13;
  s.scale.setScalar(STRIP_RADIUS * 0.032);
  return s;
}
