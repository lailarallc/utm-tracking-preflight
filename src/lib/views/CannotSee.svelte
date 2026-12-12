<script>
	// View 5 (R14, R22): what the screen cannot see, the privacy line, the hook and the intake link.
	import { hookSentence, INTAKE_URL } from '$lib/engine/copy.js';

	let { result } = $props();
</script>

<p class="lead">
	A pasted link shows how a campaign was tagged. It does not show what happens after the click. These defects need event data,
	session data or both platforms' reports, so this screen names them and does not count them.
</p>
<ul class="classes">
	<li><strong>Duplicate purchase events (class 4a).</strong> The same order sent twice inflates revenue. Needs event data.</li>
	<li><strong>Missing transaction_id (class 4b).</strong> GA4 cannot de-duplicate orders without it. Needs event data.</li>
	<li><strong>Bot and invalid traffic (class 6).</strong> Clicks that are not buyers. Needs session data.</li>
	<li><strong>Safari cookie expiry (class 8).</strong> Returning buyers counted as new. A browser fact, not a tagging fact.</li>
	<li><strong>Platform reports more than GA4 (class 9).</strong> The ad platform and GA4 count conversions differently. Needs both reports.</li>
	<li>
		<strong>Wrong channel.</strong> A link marked clean will not land in Unassigned, Direct or (not set). It may still reach the wrong channel,
		such as a paid campaign reported as Organic Social. This screen does not check that.
	</li>
</ul>
<p class="body">
	<a href="https://campaignmath.lailarallc.com" target="_blank" rel="noopener">Campaign Math</a> works through these classes on a synthetic
	quarter of GA4 data and shows what each one costs.
</p>
<p class="privacy">Nothing you pasted left this page. The screen ran in your browser, and the page is built to make no network request with your data.</p>

{#if result.rows.length}
	<div class="hook">
		<p>{hookSentence(result)} Campaign Math shows what tracking defects cost once a quarter runs.</p>
		<p><a href={INTAKE_URL} target="_blank" rel="noopener">Ask about a tracking review</a></p>
	</div>
{/if}

<style>
	.lead,
	.body,
	.privacy {
		font-size: 17px;
		line-height: 1.6;
		max-width: var(--ll-body-max-width);
		color: var(--ll-london-20);
	}
	.lead {
		margin-top: 0;
	}
	.classes {
		max-width: var(--ll-body-max-width);
		font-size: 15px;
		line-height: 1.6;
		padding-left: 1.2em;
	}
	.classes li {
		margin-bottom: var(--ll-space-sm);
	}
	.privacy {
		border-left: 3px solid var(--ll-london-85);
		padding-left: var(--ll-space-base);
	}
	.hook {
		max-width: var(--ll-body-max-width);
		margin-top: var(--ll-space-xl);
		padding-top: var(--ll-space-base);
		border-top: 1px solid var(--ll-london-85);
		font-size: 17px;
		line-height: 1.6;
	}
	a {
		color: var(--ll-london-20);
	}
	a:hover {
		color: var(--ll-chicago-20);
	}
	a:focus-visible {
		outline: 2px solid var(--ll-london-5);
		outline-offset: 2px;
	}
	@media (max-width: 640px) {
		.lead,
		.body,
		.privacy,
		.hook {
			font-size: 15px;
		}
	}
</style>
