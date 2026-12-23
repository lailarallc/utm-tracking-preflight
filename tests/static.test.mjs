// U7 / R16, R18, R21: greps over the app's own source (src/lib, src/routes, src/app.html),
// not the SvelteKit runtime.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { repo } from './helpers.mjs';

const files = ['src/lib', 'src/routes']
	.flatMap((d) => fs.readdirSync(path.join(repo, d), { recursive: true }).map((f) => path.join(d, String(f))))
	.filter((f) => /\.(js|svelte)$/.test(f))
	.concat(['src/app.html']);
const src = Object.fromEntries(files.map((f) => [f, fs.readFileSync(path.join(repo, f), 'utf8')]));
const hits = (re) => Object.entries(src).filter(([, t]) => re.test(t)).map(([f]) => f);

test('no network call in app source', () => {
	assert.deepEqual(hits(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/), []);
});
test('no storage, cookies, service worker or console in app source', () => {
	assert.deepEqual(hits(/localStorage|sessionStorage|indexedDB|document\.cookie|serviceWorker|console\./), []);
});
test('no raw HTML rendering of pasted values', () => {
	assert.deepEqual(hits(/\{@html|innerHTML/), []);
});
test('no URL, hash or history writes', () => {
	assert.deepEqual(hits(/location\.(hash|search|href)\s*=|history\.(push|replace)State|goto\(/), []);
});
test('no third-party script or analytics in the page shell', () => {
	assert.doesNotMatch(src['src/app.html'], /<script|goatcounter|gtag|googletagmanager/i);
});
test('page copy has no price, kit, sale or hands-on claim (R18)', () => {
	const copy = files.filter((f) => f.endsWith('.svelte') || f.endsWith('copy.js'));
	const bad = copy.filter((f) => /\bprice\b|\bpricing\b|\bkit\b|\bsale\b(?!")|hands-on|\$\s?\d/i.test(src[f].replace(/spring_sale|Spring_Sale/g, '')));
	assert.deepEqual(bad, []);
});
test('corrected URLs and pasted URLs are never rendered as links', () => {
	assert.deepEqual(hits(/href=\{r\.(url|corrected)\}|href=\{row\./), []);
});
test('page title is "UTM Check | Lailara LLC" (Max audit, 2026-12-12)', () => {
	assert.match(src['src/app.html'], /<title>UTM Check \| Lailara LLC<\/title>/);
});
test('visitor-facing copy has no em or en dash (title included)', () => {
	// Comments are stripped first: only text a visitor can read is held to the fleet's no-dash rule.
	const strip = (t) => t.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
	const copy = files.filter((f) => f.endsWith('.svelte') || f.endsWith('copy.js') || f.endsWith('.html'));
	assert.deepEqual(copy.filter((f) => /[–—]/.test(strip(src[f]))), []);
});
test('the page opens on the screened sample, and the headline names the count the sample holds (2027 refresh)', () => {
	const page = src['src/routes/+page.svelte'];
	assert.match(page, /onMount\(\(\) => loadExample\(true\)\)/);
	assert.match(page, /One campaign in this sample will report as four\./);
});
