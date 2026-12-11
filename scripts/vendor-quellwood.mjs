// Vendor Campaign Math's published Quellwood set as a derived landing-URL table.
//
// Usage: node scripts/vendor-quellwood.mjs <raw-dir> <campaign-math-manifest.json>
//   <raw-dir> holds the files downloaded from campaignmath.lailarallc.com/data/
//   <manifest> is `git show 4841f80:data/manifest.json` from campaign-attribution-audit
//
// Refuses to write anything unless every source file's decompressed-content sha256
// equals the pinned manifest (the manifest hashes content, not gzip bytes).
// Never touches the Campaign Math repo.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const SOURCE_REPO = 'lailarallc/campaign-attribution-audit';
const SOURCE_COMMIT = '4841f8055bbe94329e9025dc238e5a67e6390df8';
const SOURCE_BASE_URL = 'https://campaignmath.lailarallc.com/data/';
const MONTHS = ['events_2026-07.csv.gz', 'events_2026-08.csv.gz', 'events_2026-09.csv.gz'];

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');
const outDir = path.join(repo, 'vendor', 'quellwood');

const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const gunzip = (file) => zlib.gunzipSync(fs.readFileSync(file));

// RFC 4180 parser: quoted fields may hold commas, quotes ("") and newlines.
export function parseCsv(text) {
  const rows = [];
  let row = [], field = '', i = 0, quoted = false;
  while (i < text.length) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        quoted = false; i++; continue;
      }
      field += ch; i++; continue;
    }
    if (ch === '"') { quoted = true; i++; continue; }
    if (ch === ',') { row.push(field); field = ''; i++; continue; }
    if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = ''; i++; continue;
    }
    field += ch; i++;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function records(text) {
  const rows = parseCsv(text);
  const head = rows[0];
  return rows.slice(1).filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, k) => [h, r[k]])));
}

const csvCell = (v) => (/[",\n\r]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);

function main() {
  const [rawDir, manifestPath] = process.argv.slice(2);
  if (!rawDir || !manifestPath) throw new Error('usage: vendor-quellwood.mjs <raw-dir> <manifest.json>');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).files;

  // 1. Verify. Events: header from the first month, body rows of all three (split_export.py).
  const monthBufs = MONTHS.map((f) => gunzip(path.join(rawDir, f)));
  const ev = crypto.createHash('sha256');
  monthBufs.forEach((b, i) => ev.update(i === 0 ? b : b.subarray(b.indexOf(10) + 1)));
  const sessionsBuf = gunzip(path.join(rawDir, 'truth_sessions.csv.gz'));
  const seedBuf = gunzip(path.join(rawDir, 'truth_seed_log.csv.gz'));
  const got = {
    'export/events.csv.gz': ev.digest('hex'),
    'truth/sessions.csv.gz': sha(sessionsBuf),
    'truth/seed_log.csv.gz': sha(seedBuf),
  };
  for (const [k, v] of Object.entries(got)) {
    if (v !== manifest[k]) throw new Error(`hash mismatch for ${k}: got ${v}, manifest ${manifest[k]}`);
  }

  // 2. Truth: sessions keyed by (client_id, epoch second of ts); seed classes by sid.
  const truth = new Map();
  const truthBySid = new Map();
  for (const s of records(sessionsBuf.toString('utf8'))) {
    const key = `${s.client_id}|${Math.floor(Date.parse(s.ts) / 1000)}`;
    if (truth.has(key)) throw new Error(`duplicate truth join key ${key}`);
    truth.set(key, s);
    truthBySid.set(s.sid, s);
  }
  const seeded = new Map(); // sid -> {classes:Set, a2aDetail}
  for (const r of records(seedBuf.toString('utf8'))) {
    if (!['A1', 'A2a', 'A2b', 'A3', 'A7'].includes(r.class)) continue;
    const e = seeded.get(r.sid) ?? { classes: new Set(), a2aDetail: '' };
    e.classes.add(r.class);
    if (r.class === 'A2a') e.a2aDetail = r.detail;
    seeded.set(r.sid, e);
  }

  // 3. Landing table from session_start rows joined to campaign-linked, human truth sessions.
  const counts = new Map();
  const stats = { session_start: 0, joined: 0, unjoined: 0, no_link: 0, bot: 0, kept: 0, a3_in_table: 0, multi_class: 0 };
  for (const buf of monthBufs) {
    for (const e of records(buf.toString('utf8'))) {
      if (e.event_name !== 'session_start') continue;
      stats.session_start++;
      const s = truth.get(`${e.user_pseudo_id}|${e.ga_session_id}`);
      if (!s) { stats.unjoined++; continue; }
      stats.joined++;
      if (!s.link) { stats.no_link++; continue; }
      if (s.bot === '1') { stats.bot++; continue; }
      const seed = seeded.get(s.sid);
      const classes = seed ? [...seed.classes].sort() : [];
      if (classes.includes('A3')) stats.a3_in_table++;
      if (classes.length > 1) stats.multi_class++;
      const url = e.page_location.replace(/([?&]gclid=)[^&#]*/i, '$1{gclid}');
      const key = [url, s.sub, s.campaign_id, classes.join('+') || 'none', seed?.a2aDetail ?? ''].join('\u0000');
      counts.set(key, (counts.get(key) ?? 0) + 1);
      stats.kept++;
    }
  }

  const header = ['url', 'sub', 'campaign_id', 'seeded', 'a2a_detail', 'sessions'];
  const lines = [...counts.entries()]
    .map(([k, n]) => [...k.split('\u0000'), String(n)])
    .sort((a, b) => (a.join(',') < b.join(',') ? -1 : a.join(',') > b.join(',') ? 1 : 0))
    .map((r) => r.map(csvCell).join(','));
  const table = Buffer.from([header.join(','), ...lines].join('\n') + '\n', 'utf8');

  // A3 sids that exist at all in truth, for the record.
  const a3Total = [...seeded.values()].filter((v) => v.classes.has('A3')).length;

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'landing_urls.csv'), table);
  const scriptBytes = fs.readFileSync(fileURLToPath(import.meta.url));
  const out = {
    source_repo: SOURCE_REPO,
    source_commit: SOURCE_COMMIT,
    source_base_url: SOURCE_BASE_URL,
    source_files: [...MONTHS, 'truth_sessions.csv.gz', 'truth_seed_log.csv.gz'],
    source_content_sha256: got,
    derivation_script: 'scripts/vendor-quellwood.mjs',
    derivation_script_sha256: sha(scriptBytes),
    derivation_stats: { ...stats, a3_sids_in_truth: a3Total, distinct_rows: counts.size },
    sha256: { 'landing_urls.csv': sha(table) },
  };
  fs.writeFileSync(path.join(outDir, 'MANIFEST.json'), JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify(out.derivation_stats));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
