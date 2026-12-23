<script>
	// One route: inputs, the verdict, then views 2-5 as tabs. The paste and answers live
	// in component state only: never in the URL, storage, cookies or console output.
	import { onMount, tick } from 'svelte';
	import { screen } from '$lib/engine/verdict.js';
	import { lists, EXAMPLE_PASTE, EXAMPLE_ANSWERS } from '$lib/lists.js';
	import Inputs from '$lib/views/Inputs.svelte';
	import Verdict from '$lib/views/Verdict.svelte';
	import LinkTable from '$lib/views/LinkTable.svelte';
	import Variants from '$lib/views/Variants.svelte';
	import Settings from '$lib/views/Settings.svelte';
	import CannotSee from '$lib/views/CannotSee.svelte';

	const BLANK = { ownDomains: '', autoTagging: '', gateways: [], otherGateways: '', exclusions: '' };
	let paste = $state('');
	let answers = $state({ ...BLANK, gateways: [] });
	// Raw: the result is replaced whole on each screen, never mutated; deep proxies cost seconds at 5,000 rows.
	let result = $state.raw(null);
	let used = $state.raw(null);
	let status = $state('');
	let liveMsg = $state('');
	let tab = $state('links');
	// True while the result on screen is the built-in sample: the page opens on it.
	let sample = $state(false);

	const lines = (s) => String(s ?? '').split(/\r?\n/).map((l) => l.trim().toLowerCase()).filter(Boolean);
	function engineAnswers(a) {
		return {
			ownDomains: lines(a.ownDomains),
			autoTagging: a.autoTagging,
			gateways: [...new Set([...a.gateways, ...lines(a.otherGateways)])],
			exclusions: lines(a.exclusions)
		};
	}

	function announce(msg) {
		// Re-set so a repeated message is still read out.
		liveMsg = '';
		tick().then(() => (liveMsg = msg));
	}

	// quiet: screen without moving focus or the scroll position (used when the page opens on the sample).
	async function run({ quiet = false, isSample = false } = {}) {
		result = null;
		sample = false;
		const n = paste.split(/\r?\n/).filter((l) => l.trim()).length;
		if (!n) {
			status = '';
			announce('Paste at least one link to screen.');
			return;
		}
		status = `Screening ${n.toLocaleString('en-US')} ${n === 1 ? 'line' : 'lines'}…`;
		await tick();
		await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
		used = engineAnswers(answers);
		result = screen(paste, used, lists);
		status = '';
		// V5: a header with no data rows is no paste, so no verdict.
		if (!result.error && !result.rows.length && !result.rejected.length) {
			result = null;
			announce('Paste at least one link to screen.');
			return;
		}
		sample = isSample && !result.error;
		tab = 'links';
		if (quiet) return;
		announce(result.error ? result.error : `Screened ${result.rows.length} links.`);
		// Take the reader (and screen-reader focus) to the result, which sits below the form.
		await tick();
		const h = document.getElementById('verdict-title');
		h?.focus({ preventScroll: true });
		h?.scrollIntoView({ block: 'start' });
	}

	function loadExample(quiet = false) {
		paste = EXAMPLE_PASTE;
		answers = { ...EXAMPLE_ANSWERS, gateways: [...EXAMPLE_ANSWERS.gateways] };
		run({ quiet, isSample: true });
	}
	// The page opens on the sample list, already screened.
	onMount(() => loadExample(true));
	function clearAll() {
		paste = '';
		answers = { ...BLANK, gateways: [] };
		result = null;
		sample = false;
		status = '';
		announce('Cleared.');
	}

	const TABS = [
		['links', 'Links'],
		['variants', 'Variants'],
		['settings', 'Settings'],
		['cannot', 'What this cannot see']
	];
	function tabKey(e, i) {
		const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
		if (!k) return;
		e.preventDefault();
		const next = TABS[(i + k + TABS.length) % TABS.length][0];
		tab = next;
		document.getElementById(`tab-${next}`)?.focus();
	}
</script>

<div class="lailara-container">
	<header class="intro">
		{#if sample && result}
			<p class="eyebrow">UTM Check · Sample Link List</p>
			<h1 class="title answer">One campaign in this sample will report as four.</h1>
			<p class="counted">
				<span class="tag">Counted</span> from the first four links in the list below. They are one Meta campaign, with the source
				spelled facebook, Facebook and fb, and the campaign spelled spring_sale and Spring_Sale. GA4 reads each spelling as its own
				row.
			</p>
			<p class="lede">
				I wrote these 20 links with the faults in them on purpose, then screened them against Google's published GA4 channel
				rules. The verdict below counts every link. Paste your own list over the sample and it gets the same screen. Nothing you
				paste leaves this page.
			</p>
			<p class="invented">The sample links use example.com and invented campaigns, and they are a synthetic dataset.</p>
		{:else}
			<p class="eyebrow">Campaign and web analytics</p>
			<h1 class="title">UTM Check</h1>
			<p class="lede">
				Paste the campaign links you are about to launch. UTM Check reads the UTM tags the way GA4 will, tells you which links will
				land in Unassigned or Direct, and names the one fix for each. Nothing you paste leaves this page.
			</p>
		{/if}
	</header>

	<section class="block" aria-label="Links and settings to screen">
		<Inputs bind:paste bind:answers onscreen={() => run()} onexample={() => loadExample()} onclear={clearAll} />
	</section>

	<div class="sr-only" aria-live="polite">{liveMsg}</div>

	{#if status}
		<p class="status">{status}</p>
	{/if}

	{#if result}
		{#if result.error}
			<p class="alert error" role="alert">{result.error}</p>
		{:else}
			{#if result.rejected.length}
				<p class="alert warn">
					Not screened and not counted: {result.rejected.length === 1 ? 'line' : 'lines'}
					{result.rejected.map((r) => r.line).join(', ')}. Each is not an absolute http or https URL.
				</p>
			{/if}
			{#if result.unreadSpend.length}
				<p class="alert warn">
					Spend not read and not counted: {result.unreadSpend.length === 1 ? 'line' : 'lines'}
					{result.unreadSpend.join(', ')}. Each is not a plain dollar amount such as 1500 or 1,500.00.
				</p>
			{/if}
			{#if result.columns.url}
				<p class="cols">
					Read the URL from column “{result.columns.url}”{#if result.columns.spend}, spend from “{result.columns.spend}”{/if}{#if result.columns.channel},
						channel from “{result.columns.channel}”{/if}.
				</p>
			{/if}

			<section class="block">
				<Verdict {result} answers={used} />
			</section>

			{#if result.rows.length}
				<section class="block views">
					<div class="tabs" role="tablist" aria-label="Detail views">
						{#each TABS as [key, label], i (key)}
							<button
								type="button"
								role="tab"
								id="tab-{key}"
								aria-selected={tab === key}
								aria-controls="panel-{key}"
								tabindex={tab === key ? 0 : -1}
								onclick={() => (tab = key)}
								onkeydown={(e) => tabKey(e, i)}
							>
								{label}{#if key === 'variants'}&nbsp;({result.clusters.length}){/if}
							</button>
						{/each}
					</div>
					<label class="tab-select">
						<span>View</span>
						<select bind:value={tab}>
							{#each TABS as [key, label] (key)}<option value={key}>{label}</option>{/each}
						</select>
					</label>

					<div class="panel" role="tabpanel" id="panel-{tab}" aria-labelledby="tab-{tab}">
						{#if tab === 'links'}
							<LinkTable {result} answers={used} {announce} />
						{:else if tab === 'variants'}
							<Variants {result} {announce} />
						{:else if tab === 'settings'}
							<Settings {result} answers={used} />
						{:else}
							<CannotSee {result} />
						{/if}
					</div>
				</section>
			{/if}
		{/if}
	{/if}

	<section class="check" aria-labelledby="check-title">
		<h2 id="check-title" class="ll-section-title">How to Check These Figures</h2>
		<ol>
			<li>
				<strong>Count the four.</strong> Load the sample and open the Links view. The first four links are one Meta campaign.
				Read their utm_source and utm_campaign values: facebook with spring_sale, Facebook with spring_sale, fb with spring_sale,
				and facebook with Spring_Sale. That is four different pairs, so four report rows.
			</li>
			<li>
				<strong>Read the rule.</strong> The channel rules are Google's published GA4 default channel rules. The copy this page
				uses is in the repository with the date it was taken.
			</li>
			<li>
				<strong>Break one yourself.</strong> Paste a link you know is tagged correctly, delete its utm_medium, and screen it. It
				should come back Untraceable, with the fix "Add utm_medium."
			</li>
			<li>
				<strong>Take the code.</strong> The rules, the lists and the tests are in the
				<a href="https://github.com/lailarallc/utm-tracking-preflight" target="_blank" rel="noopener">public repository</a>. Every
				figure on this page is counted from the links on the page, not estimated.
			</li>
		</ol>
	</section>
</div>

<style>
	.intro {
		max-width: var(--ll-content-measure);
		margin-bottom: var(--ll-space-xl);
	}
	.eyebrow {
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--ll-hk-25);
		margin: 0 0 var(--ll-space-md);
	}
	.title {
		font-family: var(--ll-serif);
		font-size: 44px;
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.01em;
		color: var(--ll-chicago-10);
		margin: 0 0 var(--ll-space-base);
	}
	.title.answer {
		font-size: 34px;
		line-height: 1.2;
	}
	.counted,
	.invented {
		font-size: 14px;
		line-height: 1.6;
		color: var(--ll-london-35);
		margin: 0 0 var(--ll-space-md);
	}
	.tag {
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--ll-hk-25);
		border: 1px solid var(--ll-hk-25);
		border-radius: var(--ll-radius);
		padding: 0 6px;
		margin-right: 6px;
	}
	.check {
		max-width: var(--ll-content-measure);
		border-top: 1px solid var(--ll-london-85);
		padding-top: var(--ll-space-xl);
		font-size: 17px;
		line-height: 1.6;
		color: var(--ll-london-20);
	}
	.check ol {
		padding-left: 22px;
	}
	.check li {
		margin-bottom: var(--ll-space-md);
	}
	.check a {
		color: var(--ll-chicago-20);
		text-underline-offset: 2px;
	}
	.lede {
		font-size: 17px;
		line-height: 1.6;
		color: var(--ll-london-20);
		margin: 0 0 var(--ll-space-sm);
	}
	.block {
		border-top: 1px solid var(--ll-london-85);
		padding-top: var(--ll-space-xl);
		margin-bottom: var(--ll-space-2xl);
	}
	.status {
		font-size: 15px;
		color: var(--ll-london-35);
	}
	.cols {
		font-size: 14px;
		color: var(--ll-london-35);
		margin: 0 0 var(--ll-space-base);
	}
	.alert {
		font-size: 14px;
		padding: 12px 16px;
		border-radius: var(--ll-radius);
		max-width: var(--ll-body-max-width-wide);
		margin: 0 0 var(--ll-space-base);
	}
	.alert.error {
		background: var(--ll-red-95);
		border: 1px solid var(--ll-red-85);
		color: var(--ll-red-18);
	}
	.alert.warn {
		background: var(--ll-tokyo-95);
		border: 1px solid var(--ll-tokyo-85);
		color: var(--ll-tokyo-20);
	}
	.tabs {
		display: flex;
		gap: var(--ll-space-lg);
		border-bottom: 1px solid var(--ll-london-85);
		margin-bottom: var(--ll-space-lg);
	}
	.tabs button {
		font-family: var(--ll-sans);
		font-size: 15px;
		background: transparent;
		border: 0;
		border-bottom: 2px solid transparent;
		color: var(--ll-london-20);
		min-height: 44px;
		padding: 0 2px;
		cursor: pointer;
	}
	.tabs button:hover {
		color: var(--ll-hk-25);
	}
	.tabs button[aria-selected='true'] {
		color: var(--ll-london-5);
		font-weight: 600;
		border-bottom-color: var(--ll-hk-25);
	}
	.tabs button:focus-visible,
	select:focus-visible {
		outline: 2px solid var(--ll-london-5);
		outline-offset: 2px;
	}
	.tab-select {
		display: none;
	}
	select {
		font-family: var(--ll-sans);
		font-size: 15px;
		min-height: 44px;
		padding: 8px 12px;
		border: 1px solid var(--ll-london-85);
		border-radius: var(--ll-radius);
		background: #ffffff;
		color: var(--ll-london-20);
		width: 100%;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}
	@media (max-width: 640px) {
		.title {
			font-size: 30px;
		}
		.title.answer {
			font-size: 26px;
		}
		.check {
			font-size: 15px;
		}
		.lede {
			font-size: 15px;
		}
		.tabs {
			display: none;
		}
		.tab-select {
			display: flex;
			flex-direction: column;
			gap: var(--ll-space-xs);
			font-size: 14px;
			font-weight: 600;
			margin-bottom: var(--ll-space-lg);
		}
	}
</style>
