// Every vendored file matches its MANIFEST, and Quellwood is pinned to Campaign Math 4841f80.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['vendor/google', 'vendor/lists', 'vendor/quellwood'];
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

// Values copied from `git show 4841f80:data/manifest.json` in campaign-attribution-audit.
const PINNED = {
  'export/events.csv.gz': 'bef7049239e1448f78e7dbc6b806a02cd51b8460e022ef4649ae5b5430466578',
  'truth/sessions.csv.gz': '12ec79718c09e69ab26ca4090ead5308d5d9ce4fe589a52990dc4287f8d980b6',
  'truth/seed_log.csv.gz': '08e53feb7691ea3cddd02e0f9f260b8d03bed5cd4316f5604bfa8331c33e035a',
};

export function checkDir(dir) {
  const man = JSON.parse(fs.readFileSync(path.join(dir, 'MANIFEST.json'), 'utf8'));
  const onDisk = fs.readdirSync(dir).filter((f) => f !== 'MANIFEST.json').sort();
  const problems = [];
  if (JSON.stringify(onDisk) !== JSON.stringify(Object.keys(man.sha256).sort())) problems.push(`file set differs: ${onDisk} vs ${Object.keys(man.sha256)}`);
  for (const [f, h] of Object.entries(man.sha256)) {
    const p = path.join(dir, f);
    if (!fs.existsSync(p)) problems.push(`${f} missing`);
    else if (sha(p) !== h) problems.push(`${f} hash mismatch`);
  }
  return problems;
}

for (const d of DIRS) {
  test(`every file in ${d} matches its MANIFEST sha256`, () => {
    assert.deepEqual(checkDir(path.join(repo, d)), []);
  });
}

test('Quellwood source hashes equal the pinned Campaign Math 4841f80 manifest', () => {
  const man = JSON.parse(fs.readFileSync(path.join(repo, 'vendor/quellwood/MANIFEST.json'), 'utf8'));
  assert.equal(man.source_commit, '4841f8055bbe94329e9025dc238e5a67e6390df8');
  assert.deepEqual(man.source_content_sha256, PINNED);
});

test('derivation script hash in MANIFEST matches the committed script', () => {
  const man = JSON.parse(fs.readFileSync(path.join(repo, 'vendor/quellwood/MANIFEST.json'), 'utf8'));
  assert.equal(sha(path.join(repo, man.derivation_script)), man.derivation_script_sha256);
});

test('landing table holds no A3 session (A3 has no session_start by construction)', () => {
  const text = fs.readFileSync(path.join(repo, 'vendor/quellwood/landing_urls.csv'), 'utf8');
  assert.ok(!/,A3[,+]/.test(text));
  const man = JSON.parse(fs.readFileSync(path.join(repo, 'vendor/quellwood/MANIFEST.json'), 'utf8'));
  assert.equal(man.derivation_stats.a3_in_table, 0);
});

test('a tampered vendored file fails the check and is named', () => {
  const tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TEMP || '/tmp'), 'vend-'));
  for (const f of fs.readdirSync(path.join(repo, 'vendor/lists'))) fs.copyFileSync(path.join(repo, 'vendor/lists', f), path.join(tmp, f));
  fs.appendFileSync(path.join(tmp, 'gateways.txt'), 'evil.example\n');
  assert.deepEqual(checkDir(tmp), ['gateways.txt hash mismatch']);
  fs.rmSync(tmp, { recursive: true });
});

test('re-derivation is byte-identical (runs only when QUELLWOOD_RAW points at the downloads)', { skip: !process.env.QUELLWOOD_RAW }, async () => {
  const { execFileSync } = await import('node:child_process');
  const before = sha(path.join(repo, 'vendor/quellwood/landing_urls.csv'));
  execFileSync(process.execPath, ['--max-old-space-size=6000', path.join(repo, 'scripts/vendor-quellwood.mjs'), process.env.QUELLWOOD_RAW, process.env.QUELLWOOD_MANIFEST]);
  assert.equal(sha(path.join(repo, 'vendor/quellwood/landing_urls.csv')), before);
});

test('brand frame under static/lailara matches lailara-frame 1.6.0 (vendor/lailara-frame/MANIFEST.json)', () => {
  const man = JSON.parse(fs.readFileSync(path.join(repo, 'vendor/lailara-frame/MANIFEST.json'), 'utf8'));
  // The v1.6.0 tag was not pushed when this was vendored, so the frame is pinned by version and commit.
  assert.equal(man.source_version, '1.6.0');
  assert.equal(man.source_commit, '30d5e0390b39aeb30baf882d5d30afdd23342d91');
  const base = path.join(repo, 'static/lailara');
  const onDisk = ['lailara-frame.css', 'LICENSE', ...fs.readdirSync(path.join(base, 'fonts')).map((f) => 'fonts/' + f)].sort();
  assert.deepEqual(onDisk, Object.keys(man.sha256).sort());
  for (const [f, h] of Object.entries(man.sha256)) assert.equal(sha(path.join(base, f)), h, f);
  // The corrected 400 cuts; the mislabeled weight-200 file was 28,740 bytes.
  assert.equal(fs.statSync(path.join(base, 'fonts/source-sans-3-latin.woff2')).size, 15696);
});
