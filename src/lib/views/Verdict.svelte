<script>
	// View 1 (R10): the untraceable count first, then the four buckets that sum to M,
	// then the settings line set apart. Every string comes from engine/copy.js.
	import { verdictSentence, spendLine, breakdown, settingsLine, num, usd } from '$lib/engine/copy.js';

	let { result, answers } = $props();
	const items = $derived(breakdown(result));
	const m = $derived(result.rows.length);
</script>

<section class="verdict" aria-labelledby="verdict-title">
	<h2 id="verdict-title" class="eyebrow" tabindex="-1">Verdict</h2>
	<!-- Max's framing sentence (2026-12-12). It carries no figures: every number below comes from engine/copy.js (RULES section 7). -->
	<p class="lead">
		Fix the links in the first two rows before launch; the rest are reporting hygiene. Every number below comes from your paste and the
		four answers above.
	</p>
	{#if m}
		<p class="headline">
			<span class="ll-headline-number">{num(result.summary.rows.untraceable)}</span>
			<span class="of">of {num(m)} {m === 1 ? 'link' : 'links'} untraceable</span>
		</p>
	{/if}
	<p class="sentence">{verdictSentence(result)}</p>
	{#if spendLine(result)}<p class="spend">{spendLine(result)}</p>{/if}

	{#if m}
		<ol class="buckets" aria-label="All {num(m)} links by result">
			{#each items as b (b.bucket)}
				<li class={b.bucket}>
					<span class="label">{b.label}</span>
					<span class="count">{num(b.rows)}</span>
					{#if b.spend !== undefined}<span class="money">{usd(b.spend)}</span>{/if}
				</li>
			{/each}
		</ol>
		<p class="settings">{settingsLine(result, answers)}</p>
	{/if}
</section>

<style>
	.verdict {
		max-width: var(--ll-content-measure);
	}
	.lead {
		margin: 0 0 var(--ll-space-md);
	}
	.eyebrow {
		scroll-margin-top: 112px;
	}
	.eyebrow:focus {
		outline: none;
	}
	.eyebrow {
		font-family: var(--ll-sans);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--ll-hk-25);
		margin: 0 0 var(--ll-space-md);
	}
	.headline {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: var(--ll-space-sm) var(--ll-space-base);
		margin: 0 0 var(--ll-space-sm);
	}
	.of {
		font-family: var(--ll-serif);
		font-size: 22px;
		font-weight: 600;
		color: var(--ll-london-5);
	}
	.sentence {
		font-size: 17px;
		line-height: 1.6;
		color: var(--ll-london-20);
		margin: 0 0 var(--ll-space-sm);
	}
	.spend {
		font-size: 17px;
		margin: 0 0 var(--ll-space-lg);
		color: var(--ll-london-20);
	}
	.buckets {
		list-style: none;
		margin: var(--ll-space-lg) 0;
		padding: 0;
		border-top: 1px solid var(--ll-london-85);
	}
	.buckets li {
		display: grid;
		grid-template-columns: 1fr 5em 7em;
		gap: var(--ll-space-base);
		padding: var(--ll-space-sm) 0 var(--ll-space-sm) var(--ll-space-md);
		border-bottom: 1px solid var(--ll-london-85);
		border-left: 3px solid var(--ll-london-85);
		font-size: 15px;
	}
	.buckets li.untraceable {
		border-left-color: var(--ll-red-42);
		font-weight: 600;
	}
	.buckets li.check {
		border-left-color: var(--ll-tokyo-40);
	}
	.buckets li.fragmented {
		border-left-color: var(--ll-chicago-55);
	}
	.buckets li.clean {
		border-left-color: var(--ll-hk-35);
	}
	.count,
	.money {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.settings {
		font-size: 15px;
		line-height: 1.6;
		margin: 0;
		padding: var(--ll-space-md) var(--ll-space-base);
		border-left: 3px solid var(--ll-london-85);
		background: var(--ll-london-95);
		color: var(--ll-london-20);
	}
	@media (max-width: 640px) {
		.of {
			font-size: 18px;
		}
		.sentence,
		.spend {
			font-size: 15px;
		}
		.buckets li {
			grid-template-columns: 1fr 3.5em 5.5em;
			gap: var(--ll-space-sm);
		}
	}
</style>
