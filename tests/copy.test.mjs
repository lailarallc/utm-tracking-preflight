// RULES section 7: copy built from engine output, checked against strings
// written in tests/expectations/copy.json before copy.js existed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screen } from '../src/lib/engine/verdict.js';
import { verdictSentence, spendLine, breakdown, settingsLine, hookSentence, fixFor, correctedUrl } from '../src/lib/engine/copy.js';
import { toCsv, EXPORT_COLUMNS } from '../src/lib/engine/export.js';
import { vendorLists, readRepo } from './helpers.mjs';

const L = vendorLists();
const X = JSON.parse(readRepo('tests/expectations/copy.json'));
const F = JSON.parse(readRepo('tests/expectations/fixture.json'));
const paste = readRepo('tests/fixtures/preflight-20.csv');
const r = screen(paste, F.answers, L);
const byLine = Object.fromEntries(r.rows.map((x) => [x.line, x]));

test('V1-V4 and V6 on the fixture equal the pre-registered strings', () => {
  assert.equal(verdictSentence(r), X.verdict);
  assert.equal(spendLine(r), X.spend);
  assert.deepEqual(breakdown(r).map((b) => b.text), X.breakdown);
  assert.equal(settingsLine(r, F.answers), X.settings);
  assert.equal(hookSentence(r), X.hook);
});
test('V3 breakdown sums to M', () => {
  assert.equal(breakdown(r).reduce((a, b) => a + b.rows, 0), r.rows.length);
});
test('fix per row equals the pre-registered fix', () => {
  for (const [line, fix] of Object.entries(X.fixes)) assert.equal(fixFor(r, byLine[line], F.answers), fix, `line ${line}`);
});
test('corrected URL only where the fix is mechanical', () => {
  for (const [line, url] of Object.entries(X.corrected)) assert.equal(correctedUrl(r, byLine[line]), url, `line ${line}`);
});
test('V2 spend line is absent without a spend column', () => {
  const noSpend = screen(paste.replace(/,\d+$/gm, '').replace('url,channel,spend', 'url,channel'), F.answers, L);
  assert.equal(noSpend.summary.spend, undefined);
  assert.equal(spendLine(noSpend), '');
});
test('V4 blank form says the checks were skipped, not 0 gaps (R2)', () => {
  const b = screen(paste, {}, L);
  assert.equal(settingsLine(b, {}), X.blankForm);
  assert.doesNotMatch(settingsLine(b, {}), /0 gaps/);
});
test('AE3: every link clean, PayPal selected and not excluded', () => {
  const ans = { ownDomains: ['shop.example.com'], autoTagging: 'on', gateways: ['paypal.com'], exclusions: [] };
  const u = 'https://shop.example.com/?utm_source=facebook&utm_medium=paid_social&utm_campaign=a';
  const a = screen(`url,channel\n${u},Meta\n${u},Meta\n${u},Meta`, ans, L);
  assert.equal(verdictSentence(a), X.ae3Verdict);
  assert.equal(settingsLine(a, ans), X.ae3Settings);
});
test('V5 empty paste has no verdict; all-rejected paste says so', () => {
  assert.equal(verdictSentence(screen('', {}, L)), '');
  assert.equal(verdictSentence(screen('not a url\nalso not', {}, L)), 'No rows could be screened.');
});
test('V1 singular form for one link', () => {
  const one = screen('https://shop.example.com/?utm_medium=email', {}, L);
  assert.match(verdictSentence(one), /^1 of 1 link is untraceable/);
});
test('V4 not-sure and no-gateway notes', () => {
  const ans = { ownDomains: ['shop.example.com'], autoTagging: 'not sure', gateways: [], exclusions: [] };
  const s = settingsLine(screen(paste, ans, L), ans);
  assert.match(s, /No payment domains given, so class 5 was not checked\./);
  assert.match(s, /Auto-tagging unconfirmed/);
});
test('export: fixed columns, fix and corrected URL per row', () => {
  const lines = toCsv(r, F.answers).trimEnd().split('\n');
  assert.equal(lines[0], EXPORT_COLUMNS.join(','));
  assert.equal(lines.length, r.rows.length + 1);
  const row3 = lines.find((l) => l.startsWith('3,'));
  assert.ok(row3.endsWith(',' + X.corrected['3']), row3);
  const row21 = lines.find((l) => l.startsWith('21,'));
  assert.ok(row21.endsWith(','), row21);
});
test('export bytes identical across two runs (R17)', () => {
  assert.equal(toCsv(screen(paste, F.answers, L), F.answers), toCsv(screen(paste, F.answers, L), F.answers));
});

test('V2 total is the sum of the whole-dollar bucket figures shown', () => {
  const half = screen('url,spend\nhttps://a.com/,0.5\nhttps://b.com/?utm_source=x&utm_medium=email,0.5', {}, L);
  const shown = breakdown(half).reduce((a, b) => a + Math.round(b.spend), 0);
  assert.equal(spendLine(half), `They carry $${Math.round(half.summary.spend.untraceable)} of $${shown} planned spend.`);
});
