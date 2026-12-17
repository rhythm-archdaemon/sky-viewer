/**
 * Offline catalog build (not shipped). HYG v4.x CSV → compact binary in public/data/.
 *
 *   npm run catalog:build -- [path/to/hyg.csv] [maxMag ...]   (default tiers: 6.5 7.0)
 *
 * Download the CSV from https://codeberg.org/astronexus/hyg into tools/catalog-build/raw/
 * (gitignored). HYG is CC BY-SA 4.0 — keep attribution in the app credits.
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
import { basename, join } from 'node:path';
import {
  CATALOG_MAGIC,
  CATALOG_VERSION,
  FLOATS_PER_STAR,
  HEADER_BYTES,
} from '../../src/catalog/format';

const [csvPath = 'tools/catalog-build/raw/hyg.csv', ...magArgs] = process.argv.slice(2);
const tiers = (magArgs.length ? magArgs : ['6.5', '7.0']).map(Number).sort((a, b) => a - b);
const maxMag = tiers[tiers.length - 1]!;
const OUT_DIR = 'public/data';

if (!existsSync(csvPath)) {
  console.error(`Missing ${csvPath}. Download the HYG CSV first (see header of this file).`);
  process.exit(1);
}

/** Minimal CSV line parser that handles quoted fields. */
function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '',
    q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (q) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

const lines = readFileSync(csvPath, 'utf8').split(/\r?\n/).filter(Boolean);
const header = parseCsvLine(lines[0]!);
const col = (name: string) => {
  const i = header.indexOf(name);
  if (i < 0) throw new Error(`Column "${name}" not found`);
  return i;
};
const [iId, iRa, iDec, iMag, iCi, iPmRa, iPmDec] = [
  'id',
  'ra',
  'dec',
  'mag',
  'ci',
  'pmra',
  'pmdec',
].map(col) as number[];

const rows: number[][] = [];
for (const line of lines.slice(1)) {
  const f = parseCsvLine(line);
  if (f[iId!] === '0') continue; // HYG row 0 is the Sun
  const mag = Number(f[iMag!]);
  if (!Number.isFinite(mag) || mag > maxMag) continue;
  const ci = Number(f[iCi!]);
  rows.push([
    Number(f[iRa!]) * 15,
    Number(f[iDec!]),
    mag,
    Number.isFinite(ci) ? ci : 0.6,
    Number(f[iPmRa!]) || 0,
    Number(f[iPmDec!]) || 0,
  ]);
}
rows.sort((a, b) => a[2]! - b[2]!); // brightest first → enables magnitude tiers later

mkdirSync(OUT_DIR, { recursive: true });
for (const f of readdirSync(OUT_DIR)) if (/^stars\..+\.bin$/.test(f)) unlinkSync(join(OUT_DIR, f));

const manifestTiers = tiers.map((tierMag) => {
  const tierRows = rows.filter((r) => r[2]! <= tierMag);
  const buf = Buffer.alloc(HEADER_BYTES + tierRows.length * FLOATS_PER_STAR * 4);
  buf.writeUInt32LE(CATALOG_MAGIC, 0);
  buf.writeUInt32LE(CATALOG_VERSION, 4);
  buf.writeUInt32LE(tierRows.length, 8);
  tierRows.flat().forEach((v, i) => buf.writeFloatLE(v, HEADER_BYTES + i * 4));
  const hash = createHash('sha256').update(buf).digest('hex').slice(0, 10);
  const file = `stars.m${tierMag}.${hash}.bin`;
  writeFileSync(join(OUT_DIR, file), buf);
  console.log(
    `mag ≤ ${tierMag}: ${tierRows.length} stars → ${file} (${(buf.length / 1024).toFixed(0)} KB)`,
  );
  return { maxMag: tierMag, file, count: tierRows.length, bytes: buf.length };
});

writeFileSync(
  join(OUT_DIR, 'catalog-manifest.json'),
  JSON.stringify(
    {
      version: CATALOG_VERSION,
      source: `HYG v4.1 (${basename(csvPath)}), CC BY-SA 4.0, astronexus`,
      tiers: manifestTiers,
    },
    null,
    2,
  ) + '\n',
);
