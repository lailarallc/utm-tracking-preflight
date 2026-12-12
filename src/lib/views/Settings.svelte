<script>
	// View 4 (R13): the four answers, what each implies, and the gaps (RULES S5, SA).
	import { settingsGaps, num } from '$lib/engine/copy.js';

	let { result, answers } = $props();
	const s = $derived(result.settings);
	const gaps = $derived(settingsGaps(result));
	const gAds = $derived(result.rows.filter((r) => r.googleAds).length);
	const gBare = $derived(result.rows.filter((r) => r.googleAds && !r.source && !r.medium).length);
	const list = (a) => (a.length ? a.join(', ') : 'none given');
</script>

{#if s.skipped}
	<p class="lead">The form is blank, so these checks were skipped. The link screen ran without them.</p>
	<ul class="skipped">
		<li>Payment-domain self-referrals (class 5): needs the payment domains you use and the referral exclusions already set.</li>
		<li>Auto-tagging: needs the Google Ads auto-tagging answer.</li>
		<li>Redirects off your own domain (class 7): needs your own domains.</li>
	</ul>
{:else}
	<p class="lead">
		{gaps.length ? `${gaps.length} ${gaps.length === 1 ? 'gap' : 'gaps'} in the answers given.` : 'No gaps found in the answers given.'}
		Settings gaps are counted apart from links.
	</p>
	<dl>
		<div>
			<dt>Your own domains</dt>
			<dd>{list(answers.ownDomains)}</dd>
			<dd class="implies">
				{answers.ownDomains.length
					? 'Google Ads links that land on any other host are marked "check the redirect".'
					: 'Not given, so the off-domain redirect check was skipped.'}
			</dd>
		</div>
		<div>
			<dt>Referral exclusions already set</dt>
			<dd>{list(answers.exclusions)}</dd>
			<dd class="implies">A payment domain is covered when an exclusion is contained in it. GA4 offers several match types; this check assumes contains.</dd>
		</div>
		<div>
			<dt>Payment or checkout domains</dt>
			<dd>{list(answers.gateways)}</dd>
			<dd class="implies">
				{#if !answers.gateways.length}
					None given, so class 5 was not checked.
				{:else if s.gatewayGaps.length}
					Not excluded: {s.gatewayGaps.join(', ')}. A buyer who returns from one of these starts a new session credited to the payment
					domain, and the order loses its campaign.
				{:else}
					Every payment domain given is covered by an exclusion.
				{/if}
			</dd>
		</div>
		<div>
			<dt>Google Ads auto-tagging</dt>
			<dd>{answers.autoTagging || 'not answered'}</dd>
			<dd class="implies">
				{#if answers.autoTagging === 'on'}
					Google Ads links need no UTMs; GA4 reads the gclid. {num(gAds)} Google Ads {gAds === 1 ? 'link' : 'links'} in this paste.
				{:else if answers.autoTagging === 'off'}
					{s.autoTaggingGap
						? `Gap: Google Ads links without UTMs will arrive without their campaign. ${num(gBare)} of ${num(gAds)} Google Ads ${gAds === 1 ? 'link' : 'links'} in this paste ${gBare === 1 ? 'carries' : 'carry'} no UTMs.`
						: gAds
							? 'Every Google Ads link in this paste carries UTMs, so there is no gap.'
							: 'No Google Ads links in this paste, so there is no gap.'}
				{:else if answers.autoTagging === 'not sure'}
					Unconfirmed. Google Ads links without UTMs are marked "confirm auto-tagging".
				{:else}
					Not answered. Google Ads links without UTMs are marked "confirm auto-tagging".
				{/if}
			</dd>
		</div>
	</dl>
{/if}

<style>
	.lead {
		font-size: 17px;
		line-height: 1.6;
		max-width: var(--ll-body-max-width);
		color: var(--ll-london-20);
		margin: 0 0 var(--ll-space-lg);
	}
	.skipped {
		max-width: var(--ll-body-max-width);
		font-size: 15px;
		line-height: 1.6;
		padding-left: 1.2em;
	}
	dl {
		margin: 0;
		max-width: var(--ll-body-max-width-wide);
	}
	dl > div {
		border-top: 1px solid var(--ll-london-85);
		padding: var(--ll-space-md) 0;
	}
	dt {
		font-weight: 600;
		font-size: 15px;
		color: var(--ll-london-5);
	}
	dd {
		margin: var(--ll-space-xs) 0 0;
		font-size: 15px;
		word-break: break-word;
	}
	.implies {
		color: var(--ll-london-35);
		font-size: 14px;
		line-height: 1.6;
	}
</style>
