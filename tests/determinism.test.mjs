import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screen } from '../src/lib/engine/verdict.js';
import { vendorLists, readRepo } from './helpers.mjs';

const L = vendorLists();
const fx = JSON.parse(readRepo('tests/expectations/fixture.json'));
const text = readRepo('tests/fixtures/preflight-20.csv');

test('same input twice gives byte-identical output', () => {
  assert.equal(JSON.stringify(screen(text, fx.answers, L)), JSON.stringify(screen(text, fx.answers, L)));
});
test('row order does not change any row verdict or the summary', () => {
  const [head, ...body] = text.trim().split('\n');
  const rev = [head, ...body.reverse()].join('\n');
  const key = (r) => Object.fromEntries(r.rows.map((x) => [x.url + '|' + x.channel, x.bucket + ':' + x.tags.join('+')]));
  const a = screen(text, fx.answers, L), b = screen(rev, fx.answers, L);
  assert.deepEqual(key(a), key(b));
  assert.deepEqual(a.summary, b.summary);
});
