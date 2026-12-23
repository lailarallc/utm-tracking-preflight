// U7 / R16, R21: the built page, served with static/_headers applied, in headless Chromium.
// A sentinel is pasted and typed into every field; no request, URL, storage or console line
// may ever carry it. Run after `npm run build`: npm run test:browser
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'playwright-core';
import { repo, readRepo } from '../helpers.mjs';

const BUILD = path.join(repo, 'build');
const OUT = path.join(repo, 'test-results');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.txt': 'text/plain' };

// Headers for "/*" from static/_headers, as Cloudflare Pages applies them.
function pagesHeaders() {
	const out = {};
	let inBlock = false;
	for (const line of readRepo('static/_headers').split(/\r?\n/)) {
		if (/^\S/.test(line) && !line.startsWith('#')) inBlock = line.trim() === '/*';
		else if (inBlock && /^\s+\S/.test(line)) {
			const i = line.indexOf(':');
			out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
		}
	}
	return out;
}

let server, port, browser, hits = [];
const strayHits = [];
before(async () => {
	assert.ok(fs.existsSync(path.join(BUILD, 'index.html')), 'build/ is missing: run npm run build first');
	const headers = pagesHeaders();
	assert.match(headers['Content-Security-Policy'], /connect-src 'none'/);
	server = http.createServer((req, res) => {
		hits.push(req.url);
		const u = new URL(req.url, 'http://x');
		if (u.pathname.startsWith('/stray')) {
			strayHits.push(req.url);
			res.end('stray');
			return;
		}
		let p = path.join(BUILD, decodeURIComponent(u.pathname));
		if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
		if (!p.startsWith(BUILD) || !fs.existsSync(p)) {
			res.writeHead(404);
			res.end();
			return;
		}
		res.writeHead(200, { ...headers, 'Content-Type': TYPES[path.extname(p)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
		fs.createReadStream(p).pipe(res);
	});
	await new Promise((r) => server.listen(0, '127.0.0.1', r));
	port = server.address().port;
	browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
	fs.mkdirSync(OUT, { recursive: true });
});
after(async () => {
	await browser?.close();
	server?.close();
});

async function openPage(viewport = { width: 1440, height: 900 }) {
	const context = await browser.newContext({ viewport, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
	const page = await context.newPage();
	const requests = [];
	const consoleLines = [];
	page.on('request', (r) => requests.push({ url: r.url(), body: r.postData() ?? '' }));
	page.on('console', (m) => consoleLines.push(`${m.type()}: ${m.text()}`));
	page.on('pageerror', (e) => consoleLines.push(`pageerror: ${e.message}`));
	// networkidle, not load: SvelteKit imports its route chunk just after load, which raced the
	// "no requests after load" baseline (seen 2026-12-12 as nodes/1.js counted after load).
	await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
	return { context, page, requests, consoleLines };
}

const X = JSON.parse(readRepo('tests/expectations/copy.json'));

test('Load example renders the pre-registered verdict (page loader = test loader)', async () => {
	const { context, page, consoleLines } = await openPage();
	await page.getByRole('button', { name: 'Load example' }).click();
	await page.getByRole('heading', { name: 'Verdict' }).waitFor();
	const text = await page.locator('.verdict').innerText();
	assert.ok(text.includes(X.verdict), text);
	assert.ok(text.includes(X.spend), text);
	assert.ok(text.includes(X.settings), text);
	assert.deepEqual(consoleLines, []);
	await context.close();
});

test('the sentinel never leaves the page during a full paste, verdict, views, copy and export session', async () => {
	const S = 'sntl' + crypto.randomBytes(6).toString('hex');
	const paste = [
		'url,channel,spend',
		`https://shop.example.com/?utm_source=${S}&utm_medium=paid_social&utm_campaign=${S},Meta,10`,
		`https://shop.example.com/?utm_source=${S.toUpperCase()}&utm_medium=paid_social&utm_campaign=${S},Meta,20`,
		`https://${S}.example.com/promo,Google Ads,30`,
		`https://shop.example.com/?utm_source=meta&utm_medium=${S},Meta,40`,
		`https://shop.example.com/?UTM_SOURCE=tiktok&utm_medium=paid_social&utm_campaign=${S},TikTok,50`
	].join('\n');
	const { context, page, requests, consoleLines } = await openPage();
	const before = requests.length;
	await page.fill('#paste', paste);
	await page.fill('#own', `shop.example.com\n${S}.com`);
	await page.fill('#excl', `${S}.net`);
	await page.fill('#other-gw', `pay.${S}.com`);
	await page.getByLabel('paypal.com').check();
	await page.getByLabel('Not sure').check();
	await page.getByRole('button', { name: 'Screen links' }).click();
	await page.getByRole('heading', { name: 'Verdict' }).waitFor();

	// Every copy button in the link table and the variants view.
	for (const b of await page.getByRole('button', { name: /^Copy/ }).all()) await b.click();
	const dl = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Export CSV' }).click();
	const csv = fs.readFileSync(await (await dl).path(), 'utf8');
	assert.ok(csv.startsWith('line,url,channel,source,medium,campaign,bucket,tags,fix,corrected_url\n'), csv);
	assert.ok(csv.includes(S));
	for (const name of ['Variants', 'Settings', 'What this cannot see', 'Links']) {
		await page.getByRole('tab', { name: new RegExp('^' + name) }).click();
		for (const b of await page.getByRole('button', { name: /^Copy/ }).all()) await b.click();
	}
	for (const h of await page.locator('th button').all()) await h.click();

	const leaked = requests.filter((r) => (r.url + r.body).toLowerCase().includes(S));
	assert.deepEqual(leaked, [], 'a request carried the sentinel');
	assert.equal(requests.length, before, `requests after load: ${requests.slice(before).map((r) => r.url)}`);
	const state = await page.evaluate(async () => ({
		href: location.href,
		local: JSON.stringify({ ...localStorage }),
		session: JSON.stringify({ ...sessionStorage }),
		cookie: document.cookie,
		idb: indexedDB.databases ? JSON.stringify(await indexedDB.databases()) : '',
		sw: navigator.serviceWorker ? (await navigator.serviceWorker.getRegistrations()).length : 0
	}));
	for (const [k, v] of Object.entries(state)) assert.ok(!String(v).toLowerCase().includes(S), `${k} holds the sentinel`);
	assert.equal(state.sw, 0);
	assert.deepEqual(consoleLines, [], 'console output (CSP violations or logs) during the session');
	await context.close();
});

test('an injected outbound fetch, beacon and image are blocked by the CSP', async () => {
	const { context, page } = await openPage();
	const results = await page.evaluate(async (p) => {
		const out = {};
		try {
			await fetch(`http://127.0.0.1:${p}/stray-fetch`);
			out.fetch = 'sent';
		} catch {
			out.fetch = 'blocked';
		}
		try {
			out.beacon = navigator.sendBeacon(`http://127.0.0.1:${p}/stray-beacon`, 'x') ? 'queued' : 'refused';
		} catch {
			out.beacon = 'blocked';
		}
		out.img = await new Promise((r) => {
			const i = new Image();
			i.onload = () => r('loaded');
			i.onerror = () => r('blocked');
			i.src = `https://example.org/stray.png`;
		});
		return out;
	}, port);
	await page.waitForTimeout(300);
	assert.equal(results.fetch, 'blocked');
	assert.equal(results.img, 'blocked');
	assert.deepEqual(strayHits, [], 'the server received a stray request');
	await context.close();
});

test('built assets carry the lists inline and fetch nothing at runtime', () => {
	const files = fs.readdirSync(BUILD, { recursive: true }).map(String);
	assert.ok(!files.some((f) => /\.(txt|csv)$/.test(f)), files.filter((f) => /\.(txt|csv)$/.test(f)).join(','));
	const js = files.filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(BUILD, f), 'utf8')).join('\n');
	assert.ok(js.includes('sfy-payments.molops.net'), 'gateway list is bundled');
	assert.ok(js.includes('SOURCE_CATEGORY_SOCIAL'), 'source-category list is bundled');
	assert.ok(fs.existsSync(path.join(BUILD, '_headers')), '_headers ships with the build');
});

for (const [name, viewport] of [
	['1440', { width: 1440, height: 900 }],
	['375', { width: 375, height: 812 }]
]) {
	test(`design gate at ${name}px: no horizontal overflow, container within 1200px, every view renders`, async () => {
		const { context, page, consoleLines } = await openPage(viewport);
		await page.getByRole('button', { name: 'Load example' }).click();
		await page.getByRole('heading', { name: 'Verdict' }).waitFor();
		const geo = await page.evaluate(() => ({
			scroll: document.documentElement.scrollWidth,
			inner: window.innerWidth,
			container: document.querySelector('.lailara-container').getBoundingClientRect().width
		}));
		assert.ok(geo.scroll <= geo.inner, `page scrolls sideways: ${geo.scroll} > ${geo.inner}`);
		assert.ok(geo.container <= 1200, `container ${geo.container}px`);
		await page.screenshot({ path: path.join(OUT, `verdict-${name}.png`), fullPage: true });
		const views = name === '375' ? null : await page.getByRole('tab').all();
		for (const key of ['links', 'variants', 'settings', 'cannot']) {
			if (views) await page.locator(`#tab-${key}`).click();
			else await page.selectOption('.tab-select select', key);
			await page.locator(`#panel-${key}`).waitFor();
			assert.ok((await page.locator(`#panel-${key}`).innerText()).trim().length > 0, `${key} is empty`);
			{
				// Nothing on the page scrolls sideways, inside a box or otherwise: at 375 (design system,
				// Tables -> Mobile) and at 1440, where the Links columns fit their box (owner, 2026-12-12).
				const sideways = await page.evaluate(() =>
					[...document.querySelectorAll('body *')]
						.filter((e) => e.scrollWidth > e.clientWidth + 1 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowX))
						.map((e) => `${e.tagName}.${e.className} ${e.scrollWidth}/${e.clientWidth}`)
				);
				assert.deepEqual(sideways, [], `${key} at ${name} has a sideways scroll box`);
			}
			await page.screenshot({ path: path.join(OUT, `${key}-${name}.png`), fullPage: true });
		}
		// Touch targets: every visible button is at least 44px tall.
		const small = await page.evaluate(() =>
			[...document.querySelectorAll('button')]
				.filter((b) => b.offsetParent !== null && b.getBoundingClientRect().height < 44)
				.map((b) => b.textContent.trim())
		);
		assert.deepEqual(small, []);
		assert.deepEqual(consoleLines, []);
		await context.close();
	});
}

// Launched at utmcheck.lailarallc.com (owner, 2026-12-12): the page is indexable, so neither the page
// nor the headers may carry a robots block, and the canonical is the custom domain.
test('the launch build is indexable: no robots meta, no X-Robots-Tag, canonical on the domain', () => {
	const html = fs.readFileSync(path.join(BUILD, 'index.html'), 'utf8');
	assert.doesNotMatch(html, /<meta name="robots"/i);
	assert.doesNotMatch(fs.readFileSync(path.join(BUILD, '_headers'), 'utf8'), /X-Robots-Tag/i);
	assert.match(html, /<link rel="canonical" href="https:\/\/utmcheck\.lailarallc\.com\/"/);
});

test('a 5,000-row paste never blocks input for a second, and every row reaches the table', async () => {
	const N = 5000;
	const rows = ['url,channel,spend'];
	for (let i = 0; i < N; i++) rows.push(`https://shop.example.com/p${i}?utm_source=${i % 7 ? 'facebook' : 'Facebook'}&utm_medium=paid_social&utm_campaign=c${i % 40},Meta,${i}`);
	const { context, page } = await openPage();
	// One input event, as a real paste fires; typing 5,000 lines key by key is not what is being timed.
	await page.$eval('#paste', (el, v) => {
		el.value = v;
		el.dispatchEvent(new Event('input', { bubbles: true }));
	}, rows.join('\n'));
	const out = await page.evaluate(
		(n) =>
			new Promise((res) => {
				const tasks = [];
				new PerformanceObserver((l) => l.getEntries().forEach((e) => tasks.push(Math.round(e.duration)))).observe({ type: 'longtask' });
				const t0 = performance.now();
				let verdict;
				const poll = () => {
					if (verdict === undefined && document.querySelector('.verdict')) verdict = Math.round(performance.now() - t0);
					if (document.querySelectorAll('tbody tr').length >= n) return setTimeout(() => res({ verdict, tasks }), 50);
					if (performance.now() - t0 > 60000) return res({ verdict, tasks, timedOut: true });
					setTimeout(poll, 20);
				};
				document.querySelector('button[type=submit]').click();
				poll();
			}),
		N
	);
	assert.ok(!out.timedOut, 'not every row reached the table within 60s');
	assert.ok(out.verdict < 1000, `verdict after ${out.verdict}ms`);
	assert.ok(Math.max(0, ...out.tasks) < 1000, `long tasks ${out.tasks.join(",")}ms`);
	assert.match(await page.locator('.verdict').innerText(), /of 5,000 links/);
	await context.close();
});
