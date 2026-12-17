/**
 * Offline texture pipeline (not shipped).
 *
 *   npm run textures:build                 # compress every source listed in sources.json
 *   npm run textures:build -- --placeholder # also (re)generate the procedural placeholder horizon
 *
 * Horizon sources: 360° strips with transparent sky (Blender renders). Column 0 = North (azimuth 0°),
 * azimuth increasing eastward left→right. Each source declares the elevation range it covers.
 * Output: content-hashed WebP in public/textures/<kind>/ plus a manifest the client reads.
 * KTX2/Basis (toktx) can be added later for GPU-compressed upload; WebP is the baseline.
 */
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

interface HorizonSource {
  id: string;
  file: string; // relative to tools/texture-build/
  elevTopDeg: number;
  elevBottomDeg: number;
  /** Width in px of the output (power of two). */
  width?: number;
}

const ROOT = 'tools/texture-build';
const OUT = 'public/textures/horizon';
const sourcesPath = join(ROOT, 'sources.json');

async function makePlaceholder(path: string) {
  // 4096×512 covering −10°…+35° elevation (45°), horizon row at 35/45 of the height.
  const W = 4096,
    H = 512,
    top = 35,
    span = 45;
  const rowFor = (elev: number) => ((top - elev) / span) * H;
  const pts: string[] = [];
  for (let x = 0; x <= W; x += 8) {
    const a = (x / W) * Math.PI * 2;
    // Periodic so the seam at North is continuous.
    const elev =
      1.2 +
      1.6 * Math.sin(a * 3 + 0.7) +
      1.1 * Math.sin(a * 7 + 2.1) +
      0.5 * Math.sin(a * 17 + 0.3) +
      0.25 * Math.sin(a * 41);
    pts.push(`${x},${rowFor(Math.max(elev, 0.3)).toFixed(1)}`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#121628"/><stop offset="1" stop-color="#05060c"/></linearGradient></defs>
    <polygon fill="url(#g)" points="0,${H} ${pts.join(' ')} ${W},${H}"/>
    <rect x="0" y="${rowFor(0)}" width="${W}" height="${H - rowFor(0)}" fill="#06070d"/>
  </svg>`;
  mkdirSync(join(ROOT, 'raw'), { recursive: true });
  await sharp(Buffer.from(svg)).png().toFile(path);
}

const args = new Set(process.argv.slice(2));
if (args.has('--placeholder')) await makePlaceholder(join(ROOT, 'raw/placeholder-horizon.png'));

if (!existsSync(sourcesPath)) {
  console.error(`Missing ${sourcesPath}`);
  process.exit(1);
}
const sources = JSON.parse(readFileSync(sourcesPath, 'utf8')) as { horizon: HorizonSource[] };

mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.endsWith('.webp')) unlinkSync(join(OUT, f));

const entries = [];
for (const src of sources.horizon) {
  const input = join(ROOT, src.file);
  if (!existsSync(input)) {
    console.warn(`skip ${src.id}: ${input} not found (run with --placeholder for the placeholder)`);
    continue;
  }
  const img = sharp(input).ensureAlpha();
  const meta = await img.metadata();
  const width = src.width ?? Math.min(8192, meta.width ?? 4096);
  const height = Math.round(((meta.height ?? 512) / (meta.width ?? 4096)) * width);
  const buf = await img
    .resize(width, height)
    .webp({ quality: 88, alphaQuality: 100, effort: 6 })
    .toBuffer();
  const file = `${src.id}.${createHash('sha256').update(buf).digest('hex').slice(0, 10)}.webp`;
  writeFileSync(join(OUT, file), buf);
  const gpuMB = (width * height * 4 * 1.33) / 1e6;
  console.log(
    `${src.id}: ${width}×${height} → ${file} (${(buf.length / 1024).toFixed(0)} KB, ~${gpuMB.toFixed(0)} MB GPU w/ mips)`,
  );
  entries.push({
    id: src.id,
    file,
    width,
    height,
    elevTopDeg: src.elevTopDeg,
    elevBottomDeg: src.elevBottomDeg,
  });
}
writeFileSync(
  join(OUT, 'manifest.json'),
  JSON.stringify({ default: entries[0]?.id ?? null, horizons: entries }, null, 2) + '\n',
);
