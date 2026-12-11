// U4 readiness gate: the engine against pre-registered expectations
// (tests/expectations/*.json, committed in U2 before any engine code).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screen } from '../src/lib/engine/verdict.js';
import { parseDelimited } from '../src/lib/engine/parse.js';
import { vendorLists, readRepo } from './helpers.mjs';

const L = vendorLists();

// ---------- Quellwood ----------
const qx = JSON.parse(readRepo('tests/expectations/quellwood.json'));
const table = parseDelimited(readRepo('vendor/quellwood/landing_urls.csv'), ',');
const head = table[0].cells;
const truth = table.slice(1).map(({ cells }) => Object.fromEntries(head.map((h, i) => [h, cells[i]])));
const csvCell = (v) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const paste = ['url,channel,sessions', ...truth.map((t) => [t.url, qx.channelFromSub[t.sub], t.sessions].map(csvCell).join(','))].join('\n');
const q = screen(paste, qx.answers, L);

test('Quellwood: every vendored landing row is screened, none rejected', () => {
  assert.equal(q.error, undefined);
  assert.equal(q.rejected.length, 0);
  assert.equal(q.rows.length, qx.totalRows);
  assert.equal(q.rows.reduce((s, r) => s + r.weight, 0), qx.totalSessions);
});

for (const [cls, exp] of Object.entries(qx.bySeeded)) {
  test(`Quellwood ${cls}: ${exp.rows} rows / ${exp.sessions} sessions land in ${exp.bucket}${exp.tag ? ' tagged ' + exp.tag : ''}`, () => {
    const idx = truth.map((t, i) => (t.seeded === cls ? i : -1)).filter((i) => i >= 0);
    assert.equal(idx.length, exp.rows);
    const wrong = idx.filter((i) => q.rows[i].bucket !== exp.bucket || (exp.tag ? !q.rows[i].tags.includes(exp.tag) : q.rows[i].tags.length));
    const wrongSessions = wrong.reduce((s, i) => s + Number(truth[i].sessions), 0);
    assert.equal(wrongSessions, qx.toleranceSessions, `misclassified: ${wrong.slice(0, 5).map((i) => `${truth[i].url} -> ${q.rows[i].bucket} [${q.rows[i].tags}]`).join('; ')}`);
  });
}

test('Quellwood bucket totals (rows and sessions) equal pre-registered values and sum to M', () => {
  assert.deepEqual(q.summary.rows, qx.bucketRows);
  assert.deepEqual(q.summary.weight, qx.bucketSessions);
});

test('Quellwood: no A3 session is in the table, so class 3 is proven on the fixture instead', () => {
  assert.equal(truth.filter((t) => t.seeded.includes('A3')).length, 0);
});

// ---------- 20-URL fixture ----------
const fx = JSON.parse(readRepo('tests/expectations/fixture.json'));
const f = screen(readRepo('tests/fixtures/preflight-20.csv'), fx.answers, L);

test('Fixture: rejected lines', () => {
  assert.deepEqual(f.rejected.map((r) => r.line), fx.rejectedLines);
});
for (const e of fx.rows) {
  test(`Fixture line ${e.line}: ${e.bucket} [${e.tags.join(' ') || 'no tags'}]`, () => {
    const r = f.rows.find((x) => x.line === e.line);
    assert.ok(r, 'row missing');
    assert.deepEqual({ tags: r.tags, bucket: r.bucket }, { tags: e.tags, bucket: e.bucket });
  });
}
test('Fixture bucket rows and spend', () => {
  assert.deepEqual(f.summary.rows, fx.bucketRows);
  assert.deepEqual(f.summary.spend, fx.bucketSpend);
  assert.equal(Object.values(f.summary.spend).reduce((a, b) => a + b, 0), fx.totalSpend);
});
test('Fixture canonical cluster picks', () => {
  for (const [k, v] of Object.entries(fx.canonical)) {
    const [field, key] = k.split(':');
    assert.equal(f.clusters.find((c) => c.field === field && c.key === key)?.canonical, v, k);
  }
});
test('Fixture settings: gateway gaps', () => {
  assert.deepEqual(f.settings.gatewayGaps, fx.settingsGaps);
});
