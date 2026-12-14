// Tests the 2026-12-12 code review listed as missing (PLAN.md "Code review follow-ups").
// Expected values come from Google's channel rules (vendor/google/channel-rules.md) and
// docs/RULES.md, not from engine output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manualChannel } from '../src/lib/engine/rules.js';
import { screen } from '../src/lib/engine/verdict.js';
import { fixFor, correctedUrl } from '../src/lib/engine/copy.js';
import { toCsv } from '../src/lib/engine/export.js';
import { vendorLists } from './helpers.mjs';

const L = vendorLists();
const ON = { ownDomains: [], autoTagging: 'on', gateways: [], exclusions: [] };

// One pair per default channel, in Google's evaluation order. "acme" has no source category.
const CHANNELS = [
  ['Direct', '(direct)', '(none)', ''],
  ['Cross-network', 'google', 'cpc', 'q1 cross-network'],
  ['Paid Shopping', 'amazon', 'cpc', ''],
  ['Paid Shopping', 'acme', 'cpc', 'summer_shopping'],
  ['Paid Search', 'google', 'cpc', ''],
  ['Paid Social', 'facebook', 'paid_social', ''],
  ['Paid Video', 'youtube', 'cpv', ''],
  ['Display', 'acme', 'display', ''],
  ['Display', 'acme', 'cpm', ''],
  ['Paid Other', 'acme', 'ppc', ''],
  ['Organic Shopping', 'amazon', 'referral', ''],
  ['Organic Social', 'acme', 'social', ''],
  ['Organic Video', 'acme', 'video', ''],
  ['Organic Search', 'acme', 'organic', ''],
  ['Referral', 'acme', 'referral', ''],
  ['Email', 'acme', 'email', ''],
  ['Affiliates', 'acme', 'affiliate', ''],
  ['Audio', 'acme', 'audio', ''],
  ['SMS', 'acme', 'sms', ''],
  ['Mobile Push Notifications', 'acme', 'web_push', ''],
  ['AI Assistant', 'acme', 'ai-assistant', ''],
  [null, 'acme', 'social_ad', ''],
];
test('manualChannel reaches each default channel by its own rule, and null for Unassigned', () => {
  for (const [want, s, m, c] of CHANNELS) {
    assert.equal(manualChannel(s, m, c, L.sourceCategories), want, `${s} / ${m} / ${c}`);
  }
});

test('bare gclid link, unlabelled, auto-tagging off: C1 untraceable, not CU (RULES CU, C1)', () => {
  const off = { ...ON, autoTagging: 'off' };
  const r = screen('https://shop.example.com/?gclid=abc', off, L);
  const row = r.rows[0];
  assert.equal(row.googleAds, true);
  assert.deepEqual(row.tags, ['C1']);
  assert.equal(row.bucket, 'untraceable');
  assert.equal(fixFor(r, row, off), 'Auto-tagging is off: turn it on in Google Ads, or add utm_source and utm_medium.');
});

test('autoTaggingGap: on and "not sure" are not gaps; an unanswered question is not checked (RULES SA)', () => {
  const paste = 'url,channel\nhttps://a.com/,Google Ads';
  assert.equal(screen(paste, ON, L).settings.autoTaggingGap, false);
  assert.equal(screen(paste, { ...ON, autoTagging: 'not sure' }, L).settings.autoTaggingGap, false);
  // Form not blank (own domain given), auto-tagging left unanswered.
  const unanswered = screen(paste, { ...ON, ownDomains: ['a.com'], autoTagging: '' }, L);
  assert.equal(unanswered.settings.skipped, false);
  assert.equal(unanswered.settings.autoTaggingGap, null);
});

test('toCsv uses the answers for the fix column', () => {
  const paste = 'url,channel\nhttps://a.com/p,Google Ads';
  const off = { ...ON, autoTagging: 'off' };
  const fixCell = (answers) => toCsv(screen(paste, answers, L), answers).trimEnd().split('\n')[1];
  assert.ok(fixCell(off).includes('Auto-tagging is off: turn it on in Google Ads'), fixCell(off));
  // Unanswered: the same row is CA, not C1 (RULES "Auto-tagging not sure", blank treated alike).
  assert.ok(fixCell(undefined).includes('Confirm auto-tagging is on in Google Ads.'), fixCell(undefined));
});

test('correctedUrl decodes values to match, re-encodes the canonical, keeps other bytes', () => {
  const paste = [
    'https://a.com/?utm_source=facebook&utm_medium=paid_social&utm_campaign=spring_sale',
    'https://a.com/?utm_source=facebook&utm_medium=paid_social&utm_campaign=spring_sale',
    'https://a.com/?utm_source=facebook&utm_medium=paid_social&utm_campaign=Spring%20Sale&utm_content=a%26b#top',
  ].join('\n');
  const r = screen(paste, ON, L);
  const row = r.rows.find((x) => x.line === 3);
  assert.deepEqual(row.tags, ['C2A']);
  assert.equal(
    correctedUrl(r, row),
    'https://a.com/?utm_source=facebook&utm_medium=paid_social&utm_campaign=spring_sale&utm_content=a%26b#top',
  );
});
