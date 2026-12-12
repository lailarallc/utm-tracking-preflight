<script>
	// View 2 (R11, R15): every screened row, clean ones included, with tags and one fix each.
	import { fixFor, correctedUrl, TAG_LABEL, BUCKET_LABEL } from '$lib/engine/copy.js';
	import { toCsv } from '$lib/engine/export.js';
	import { copyText, downloadCsv } from '$lib/clip.js';
	import { BUCKETS } from '$lib/engine/verdict.js';

	let { result, answers, announce } = $props();

	const rows = $derived(
		result.rows.map((r) => ({ ...r, fix: fixFor(result, r, answers), corrected: correctedUrl(result, r) }))
	);

	let sortKey = $state('line');
	let sortDir = $state(1);
	const rank = (r) => BUCKETS.indexOf(r.bucket);
	const KEYS = {
		line: (a, b) => a.line - b.line,
		result: (a, b) => rank(a) - rank(b) || a.line - b.line,
		tags: (a, b) => (a.tags.join(' ') < b.tags.join(' ') ? -1 : a.tags.join(' ') > b.tags.join(' ') ? 1 : 0) || a.line - b.line
	};
	const sorted = $derived([...rows].sort((a, b) => sortDir * KEYS[sortKey](a, b)));

	// Rows are added in chunks after the verdict paints: laying out a 5,000-row table in one
	// task blocks input for seconds. Every row is rendered in the end; nothing is paginated.
	const CHUNK = 150;
	let shown = $state(0);
	$effect(() => {
		const n = sorted.length;
		let count = n <= CHUNK ? n : 0;
		shown = count;
		let timer;
		const step = () => {
			count = Math.min(count + CHUNK, n);
			shown = count;
			if (count < n) timer = setTimeout(step, 0);
		};
		if (count < n) timer = setTimeout(step, 0);
		return () => clearTimeout(timer);
	});
	const visible = $derived(sorted.slice(0, shown));

	function sortBy(key) {
		if (sortKey === key) sortDir = -sortDir;
		else {
			sortKey = key;
			sortDir = 1;
		}
		announce(`Sorted by ${key}, ${sortDir === 1 ? 'ascending' : 'descending'}.`);
	}
	const ariaSort = (key) => (sortKey === key ? (sortDir === 1 ? 'ascending' : 'descending') : 'none');

	async function copyFix(text, e) {
		announce(await copyText(text, e.currentTarget.previousElementSibling));
	}
	function exportCsv() {
		downloadCsv(toCsv(result, answers), 'tracking-preflight.csv');
		announce(`Downloaded tracking-preflight.csv with ${rows.length} rows.`);
	}
</script>

<div class="bar">
	<p class="note">
		{rows.length} screened {rows.length === 1 ? 'row' : 'rows'}, clean rows included. Corrected URLs appear in the export only
		where the fix is mechanical.
		{#if shown < sorted.length}Showing {shown.toLocaleString('en-US')} of {sorted.length.toLocaleString('en-US')}; the rest are loading.{/if}
	</p>
	<button type="button" class="secondary" onclick={exportCsv}>Export CSV</button>
</div>

<!-- A scrolling region must take focus so keyboard users can scroll it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="scroll" role="region" aria-label="Screened links" tabindex="0">
	<table>
		<!-- Fixed widths: auto table layout over thousands of rows costs seconds of layout. -->
		<colgroup>
			<col class="c-line" /><col class="c-url" /><col class="c-src" /><col class="c-src" /><col class="c-camp" /><col class="c-res" /><col class="c-tag" /><col class="c-fix" />
		</colgroup>
		<thead>
			<tr>
				<th class="num" aria-sort={ariaSort('line')}><button type="button" onclick={() => sortBy('line')}>Line</button></th>
				<th>URL</th>
				<th>Source</th>
				<th>Medium</th>
				<th>Campaign</th>
				<th aria-sort={ariaSort('result')}><button type="button" onclick={() => sortBy('result')}>Result</button></th>
				<th aria-sort={ariaSort('tags')}><button type="button" onclick={() => sortBy('tags')}>Class</button></th>
				<th>Fix</th>
			</tr>
		</thead>
		<tbody>
			{#each visible as r (r.line)}
				<tr>
					<td class="num">{r.line}</td>
					<td class="url">{r.url}</td>
					<td>{r.source}</td>
					<td>{r.medium}</td>
					<td>{r.campaign}</td>
					<td><span class="bucket {r.bucket}">{BUCKET_LABEL[r.bucket]}</span></td>
					<td>
						{#each r.tags as t (t)}<span class="tag" title={t}>{TAG_LABEL[t]}</span>{/each}
					</td>
					<td class="fix">
						{#if r.fix}
							<span>{r.fix}</span>
							<button type="button" class="copy" aria-label="Copy the fix for line {r.line}" onclick={(e) => copyFix(r.fix, e)}>Copy</button>
						{:else}
							<span class="none">None needed</span>
						{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.bar {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: var(--ll-space-base);
		margin-bottom: var(--ll-space-base);
	}
	.note {
		margin: 0;
		font-size: 14px;
		color: var(--ll-london-35);
		max-width: var(--ll-body-max-width);
	}
	.scroll {
		max-height: 70vh;
		overflow: auto;
		border: 1px solid var(--ll-london-85);
		-webkit-overflow-scrolling: touch;
	}
	.scroll:focus-visible {
		outline: 2px solid var(--ll-london-5);
		outline-offset: 2px;
	}
	table {
		border-collapse: collapse;
		width: 100%;
		min-width: 1180px;
		font-size: 13px;
		table-layout: fixed;
	}
	.c-line {
		width: 52px;
	}
	.c-url {
		width: 270px;
	}
	.c-src {
		width: 100px;
	}
	.c-camp {
		width: 110px;
	}
	.c-res {
		width: 150px;
	}
	.c-tag {
		width: 140px;
	}
	.c-fix {
		width: 258px;
	}
	td {
		overflow-wrap: anywhere;
	}
	th {
		position: sticky;
		top: 0;
		background: var(--ll-chicago-20);
		color: #ffffff;
		font-weight: 600;
		text-align: left;
		padding: 8px 12px;
		border-right: 1px solid var(--ll-chicago-10);
		white-space: nowrap;
		z-index: 1;
	}
	th button {
		all: unset;
		cursor: pointer;
		text-decoration: underline;
		min-height: 44px;
		display: inline-flex;
		align-items: center;
	}
	th button:focus-visible {
		outline: 2px solid #ffffff;
		outline-offset: 2px;
	}
	th[aria-sort='ascending'] button::after {
		content: ' ▲';
	}
	th[aria-sort='descending'] button::after {
		content: ' ▼';
	}
	td {
		padding: 8px 12px;
		border-bottom: 1px solid var(--ll-london-90);
		color: var(--ll-london-20);
		vertical-align: top;
	}
	tbody tr:nth-child(odd) td {
		background: #ffffff;
	}
	tbody tr:nth-child(even) td {
		background: var(--ll-canvas);
	}
	.num {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.url {
		word-break: break-all;
		font-size: 12px;
	}
	.fix span {
		display: block;
	}
	.none {
		color: var(--ll-london-35);
	}
	.bucket,
	.tag {
		display: inline-block;
		font-size: 12px;
		font-weight: 600;
		padding: 3px 10px;
		border-radius: var(--ll-radius);
		margin: 0 4px 4px 0;
		white-space: nowrap;
	}
	.tag {
		background: var(--ll-london-95);
		color: var(--ll-london-20);
		font-weight: 400;
	}
	.bucket.untraceable {
		background: var(--ll-red-95);
		color: var(--ll-red-18);
	}
	.bucket.check {
		background: var(--ll-sg-95);
		color: var(--ll-sg-20);
	}
	.bucket.fragmented {
		background: var(--ll-chicago-95);
		color: var(--ll-chicago-20);
	}
	.bucket.clean {
		background: var(--ll-hk-95);
		color: var(--ll-hk-20);
	}
	button.secondary,
	button.copy {
		font-family: var(--ll-sans);
		font-weight: 600;
		background: transparent;
		color: var(--ll-chicago-20);
		border: 1px solid var(--ll-chicago-20);
		border-radius: var(--ll-radius);
		cursor: pointer;
	}
	button.secondary {
		font-size: 14px;
		min-height: 44px;
		padding: 8px 20px;
	}
	button.copy {
		font-size: 12px;
		min-height: 44px;
		min-width: 44px;
		padding: 4px 12px;
		margin-top: 4px;
	}
	button.secondary:hover,
	button.copy:hover {
		background: var(--ll-chicago-95);
	}
	button.secondary:focus-visible,
	button.copy:focus-visible {
		outline: 2px solid var(--ll-london-5);
		outline-offset: 2px;
	}
</style>
