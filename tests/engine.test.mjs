// Unit tests for docs/RULES.md, one block per rule. Written before the engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePaste } from '../src/lib/engine/parse.js';
import { screen } from '../src/lib/engine/verdict.js';
import { toCsv } from '../src/lib/engine/export.js';
import { vendorLists } from './helpers.mjs';

const L = vendorLists();
const ON = { ownDomains: ['shop.example.com'], autoTagging: 'on', gateways: [], exclusions: [] };
const run = (text, answers = ON) => screen(text, answers, L);
const one = (url, channel = 'Meta', answers = ON) => run(`url,channel\n${url},${channel}`, answers).rows[0];
const U = 'https://shop.example.com/';

// ---- P1-P4 parsing ----
test('P1 one URL per line when the first line has no comma or tab', () => {
  const p = parsePaste(`${U}?a=1\n\n  ${U}b  \n`);
  assert.equal(p.error, undefined);
  assert.deepEqual(p.rows.map((r) => [r.line, r.url]), [[1, `${U}?a=1`], [3, `${U}b`]]);
});
test('P1 tab-separated table is detected', () => {
  const p = parsePaste(`url\tspend\n${U}\t12`);
  assert.equal(p.rows[0].url, U);
  assert.equal(p.rows[0].spend, 12);
});
test('P1 quoted CSV field with a comma is one cell', () => {
  const p = parsePaste(`url,spend\n"${U}?utm_content=a,b","1,200"`);
  assert.equal(p.rows[0].url, `${U}?utm_content=a,b`);
  assert.equal(p.rows[0].spend, 1200);
});
test('P2 leftmost matching header wins and case is ignored', () => {
  const p = parsePaste(`Landing Page,URL,Budget,Platform\n${U}a,${U}b,5,Meta`);
  assert.equal(p.columns.url, 'Landing Page');
  assert.equal(p.rows[0].url, `${U}a`);
  assert.equal(p.rows[0].spend, 5);
  assert.equal(p.rows[0].channel, 'Meta');
});
test('P2 table with no URL column is an error and screens nothing (AE4)', () => {
  const r = run(`name,spend\nfoo,1`);
  assert.match(r.error, /No URL column found/);
  assert.equal(r.rows.length, 0);
});
test('P3 non-http(s) and relative URLs are rejected by line number', () => {
  const p = parsePaste(`url\njavascript:alert(1)\nshop.example.com/x\ndata:text/html,hi\nftp://x.com/\n${U}`);
  assert.deepEqual(p.rejected.map((r) => r.line), [1, 2, 3, 4, 5], 'lone "url" header has no comma, so RULES P1 reads a URL list');
  assert.equal(p.rows.length, 1);
});
test('P4 names case-insensitive, values decoded and trimmed, first value wins, fragment ignored', () => {
  const r = one(`${U}?UTM_Source=%20face+book%20&utm_source=acme&utm_medium=paid_social#utm_medium=zzz`);
  assert.equal(r.source, 'face book');
  assert.equal(r.medium, 'paid_social');
});

// ---- P5 labels ----
test('P5 label groups', () => {
  assert.equal(one(U, 'AdWords').group, 'Google Ads');
  assert.equal(one(U, ' instagram ').group, 'Meta');
  assert.equal(one(U, 'Newsletter').group, 'Email');
  assert.equal(one(U, 'Bing').group, 'Other');
  assert.equal(one(U, '').group, 'Unlabelled');
});

// ---- C1 ----
test('C1(a) labelled bare link is untraceable', () => {
  assert.deepEqual(one(`${U}collections/all`).tags, ['C1']);
});
test('C1(b) source without medium', () => {
  assert.deepEqual(one(`${U}?utm_source=newsletter`, 'Email').tags, ['C1']);
});
test('C1(c) UTMs only after #', () => {
  assert.deepEqual(one(`${U}#utm_source=a&utm_medium=email`, 'Email').tags, ['C1']);
});
test('C1 not raised on Google Ads row with auto-tagging on', () => {
  assert.deepEqual(one(`${U}p`, 'Google Ads').tags, []);
});
test('auto-tagging off: Google Ads and unlabelled bare links are C1', () => {
  const off = { ...ON, autoTagging: 'off' };
  assert.deepEqual(one(`${U}p`, 'Google Ads', off).tags, ['C1']);
  assert.deepEqual(one(`${U}p`, '', off).tags, ['C1']);
});
test('auto-tagging not sure or blank: Google Ads bare link is CA, check before launch', () => {
  const r = one(`${U}p`, 'Google Ads', { ...ON, autoTagging: 'not sure' });
  assert.deepEqual(r.tags, ['CA']);
  assert.equal(r.bucket, 'check');
  assert.deepEqual(one(`${U}p`, 'Google Ads', { ...ON, autoTagging: undefined }).tags, ['CA']);
});

// ---- C2B ----
test('C2B off-spec pairs are untraceable; valid pairs are not (case-insensitive)', () => {
  assert.deepEqual(one(`${U}?utm_source=meta&utm_medium=social_ad`).tags, ['C2B']);
  assert.deepEqual(one(`${U}?utm_source=quellwood_news&utm_medium=newsletter`, 'Email').tags, ['C2B']);
  for (const q of ['utm_source=facebook&utm_medium=paid_social', 'utm_source=FACEBOOK&utm_medium=Paid_Social',
    'utm_source=quellwood_news&utm_medium=email', 'utm_source=partner_network&utm_medium=affiliate',
    'utm_source=acme&utm_medium=cpc', 'utm_source=acme&utm_medium=retargeting', 'utm_source=acme&utm_medium=banner',
    'utm_source=acme&utm_medium=sm', 'utm_source=acme&utm_medium=web-push', 'utm_source=firebase&utm_medium=x',
    'utm_source=acme&utm_medium=y&utm_campaign=summer-shop', 'utm_source=acme&utm_medium=y&utm_campaign=a-cross-network',
    'utm_source=sms&utm_medium=y', 'utm_source=acme&utm_medium=e mail', 'utm_source=acme&utm_medium=ai-assistant',
    'utm_source=acme&utm_medium=organic', 'utm_source=acme&utm_medium=promo-video', 'utm_source=(direct)&utm_medium=(none)']) {
    assert.deepEqual(one(`${U}?${q}`).tags, [], q);
  }
});
test('C2B SHOP_RE does not match "workshop" (letter before shop) but matches "e-shop"', () => {
  assert.deepEqual(one(`${U}?utm_source=acme&utm_medium=y&utm_campaign=workshop`).tags, ['C2B']);
  assert.deepEqual(one(`${U}?utm_source=acme&utm_medium=y&utm_campaign=eshop`).tags, []);
});

// ---- C3 ----
test('C3 source missing, placeholder or template token', () => {
  for (const q of ['utm_medium=email', 'utm_source=&utm_medium=email', 'utm_source=TBD&utm_medium=email',
    'utm_source={source}&utm_medium=email', 'utm_source={{site}}&utm_medium=email', 'utm_source=[src]&utm_medium=email',
    'utm_source=<src>&utm_medium=email']) {
    assert.ok(one(`${U}?${q}`, 'Email').tags.includes('C3'), q);
  }
  assert.ok(!one(`${U}?utm_source=google&utm_medium=cpc&gclid={gclid}`, 'Google Ads').tags.includes('C3'));
});

// ---- C7, CU, CK, CD ----
test('C7 http, shortener (incl. subdomain) or foreign host on Google Ads rows', () => {
  assert.deepEqual(one('http://shop.example.com/', 'Google Ads').tags, ['C7']);
  assert.deepEqual(one('https://bit.ly/x', 'Google Ads').tags, ['C7']);
  assert.deepEqual(one('https://www.bit.ly/x', 'Google Ads').tags, ['C7']);
  assert.deepEqual(one('https://other.com/x', 'Google Ads').tags, ['C7']);
  assert.deepEqual(one('https://m.shop.example.com/x', 'Google Ads').tags, []);
  assert.deepEqual(one('https://other.com/x', 'Google Ads', { ...ON, ownDomains: [] }).tags, []);
  assert.deepEqual(one('https://bit.ly/x', 'Meta').tags, ['C1'], 'C7 is Google Ads rows only');
});
test('Google Ads row by gclid or google/cpc even when unlabelled', () => {
  assert.deepEqual(one('https://other.com/?gclid=abc', '').tags, ['C7']);
  assert.deepEqual(one('https://other.com/?utm_source=google&utm_medium=cpc', '').tags, ['C7']);
});
test('CU unlabelled bare link is check before launch', () => {
  const r = one(`${U}p`, '');
  assert.deepEqual(r.tags, ['CU']);
  assert.equal(r.bucket, 'check');
});
test('CK uppercase parameter name, CD duplicate parameter', () => {
  assert.deepEqual(one(`${U}?Utm_Source=facebook&utm_medium=paid_social`).tags, ['CK']);
  assert.deepEqual(one(`${U}?utm_source=facebook&utm_medium=paid_social&utm_medium=x`).tags, ['CD']);
});

// ---- C2A clusters ----
test('C2A AE1: facebook x5, Facebook x3, fb x2 -> 0 untraceable, 5 fragmented, 5 clean, canonical facebook', () => {
  const urls = [...Array(5).fill('facebook'), ...Array(3).fill('Facebook'), ...Array(2).fill('fb')]
    .map((s) => `${U}?utm_source=${s}&utm_medium=paid_social&utm_campaign=c`);
  const r = run('url,channel\n' + urls.map((u) => `${u},Meta`).join('\n'));
  assert.deepEqual(r.summary.rows, { untraceable: 0, check: 0, fragmented: 5, clean: 5 });
  const cl = r.clusters.find((c) => c.field === 'source');
  assert.equal(cl.canonical, 'facebook');
  assert.equal(r.clusters.length, 1);
});
test('C2A separator folding joins qw_x and "qw x"; lowercase-no-space value is canonical', () => {
  const r = run(`url,channel\n${U}?utm_source=a&utm_medium=email&utm_campaign=qw x,Email\n${U}?utm_source=a&utm_medium=email&utm_campaign=qw x,Email\n${U}?utm_source=a&utm_medium=email&utm_campaign=qw_x,Email`);
  assert.equal(r.clusters[0].canonical, 'qw_x');
  assert.deepEqual(r.rows.map((x) => x.bucket), ['fragmented', 'fragmented', 'clean']);
});
test('C2A tie on row count goes to the lexically smallest value', () => {
  const r = run(`url\n${U}?utm_source=AB&utm_medium=email\n${U}?utm_source=Ab&utm_medium=email`, { ...ON });
  assert.equal(r.clusters[0].canonical, 'AB');
});
test('C2A does not fold spelling changes outside the key (chili vs chilli)', () => {
  const r = run(`url,channel\n${U}?utm_source=a&utm_medium=email&utm_campaign=chili,Email\n${U}?utm_source=a&utm_medium=email&utm_campaign=chilli,Email`);
  assert.equal(r.clusters.length, 0);
});

// ---- verdict ----
test('precedence: untraceable > check > fragmented > clean, and buckets sum to M', () => {
  const r = run(`url,channel\n${U}?utm_source=Meta&utm_medium=social_ad,Meta\n${U}?utm_source=meta&utm_medium=social_ad,Meta\n${U}?UTM_SOURCE=Tiktok&utm_medium=paid_social,TikTok\n${U}?utm_source=tiktok&utm_medium=paid_social,TikTok`);
  assert.deepEqual(r.rows.map((x) => x.bucket), ['untraceable', 'untraceable', 'check', 'clean']);
  const s = r.summary.rows;
  assert.equal(s.untraceable + s.check + s.fragmented + s.clean, r.rows.length);
});
test('weighted counts sum to the column total over screened rows only', () => {
  const r = run(`url,channel,spend\n${U},Meta,"$1,000"\nnope,,5\n${U}?utm_source=a&utm_medium=email,Email,250.5`);
  assert.deepEqual(r.summary.spend, { untraceable: 1000, check: 0, fragmented: 0, clean: 250.5 });
});

// ---- settings ----
test('S5 gateway gap uses contains; exclusions normalised', () => {
  const r = run(U, { ...ON, gateways: ['paypal.com', 'checkout.stripe.com', 'shop.app'], exclusions: ['https://Stripe.com/x', ''] });
  assert.deepEqual(r.settings.gatewayGaps, ['paypal.com', 'shop.app']);
});
test('blank form skips settings checks rather than reporting 0 gaps', () => {
  const r = screen(U, undefined, L);
  assert.equal(r.settings.skipped, true);
  assert.equal(r.settings.gatewayGaps, null);
});
test('SA: auto-tagging off with Google Ads rows is a gap', () => {
  const r = run(`url,channel\n${U},Google Ads`, { ...ON, autoTagging: 'off' });
  assert.equal(r.settings.autoTaggingGap, true);
});

// ---- export ----
test('CSV export neutralises formula-leading cells and quotes', () => {
  const r = run(`url,channel\n${U}?utm_source==HYPERLINK("x")&utm_medium=email,=cmd`);
  const csv = toCsv(r);
  assert.ok(csv.includes("'=cmd"), csv);
  assert.doesNotMatch(csv, /(^|,)"?[=+\-@\t\r]/m);
});
