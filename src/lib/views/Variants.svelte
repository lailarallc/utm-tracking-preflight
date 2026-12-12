<script>
	// View 3 (R12): each spelling cluster, its members, row counts and the canonical pick.
	import { copyText } from '$lib/clip.js';

	let { result, announce } = $props();
	const FIELD = { source: 'utm_source', medium: 'utm_medium', campaign: 'utm_campaign' };

	async function copy(text, e) {
		announce(await copyText(text, e.currentTarget.previousElementSibling));
	}
</script>

{#if !result.clusters.length}
	<p class="empty">No spelling variants found.</p>
{:else}
	<p class="note">
		Values that differ only in case, separators or a pinned alias (fb, ig) split one campaign into several report rows. The
		canonical spelling is the one already in lowercase with no spaces; failing that, the one on the most rows.
	</p>
	<div class="clusters">
		{#each result.clusters as c (c.field + c.key)}
			<section class="cluster" aria-label="{FIELD[c.field]} variants of {c.canonical}">
				<h3>{FIELD[c.field]}</h3>
				<p class="canon">
					<span>Use <strong>{c.canonical}</strong></span>
					<button type="button" class="copy" aria-label="Copy {c.canonical}" onclick={(e) => copy(c.canonical, e)}>Copy</button>
				</p>
				<table>
					<thead><tr><th>Spelling</th><th class="num">Rows</th><th>Status</th></tr></thead>
					<tbody>
						{#each c.values as v (v.value)}
							<tr>
								<td class="val">{v.value}</td>
								<td class="num">{v.rows}</td>
								<td>{v.value === c.canonical ? 'Canonical' : 'Variant'}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</section>
		{/each}
	</div>
{/if}

<style>
	.empty,
	.note {
		font-size: 15px;
		line-height: 1.6;
		max-width: var(--ll-body-max-width);
		color: var(--ll-london-20);
	}
	.clusters {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
		gap: var(--ll-space-lg);
	}
	.cluster {
		border-top: 1px solid var(--ll-london-85);
		padding-top: var(--ll-space-md);
	}
	h3 {
		font-family: var(--ll-sans);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--ll-london-35);
		margin: 0 0 var(--ll-space-xs);
	}
	.canon {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--ll-space-base);
		margin: 0 0 var(--ll-space-sm);
		font-size: 15px;
		word-break: break-all;
	}
	table {
		border-collapse: collapse;
		width: 100%;
		font-size: 13px;
	}
	th {
		background: var(--ll-chicago-20);
		color: #ffffff;
		font-weight: 600;
		text-align: left;
		padding: 8px 12px;
	}
	td {
		padding: 8px 12px;
		border-bottom: 1px solid var(--ll-london-90);
	}
	tbody tr:nth-child(odd) td {
		background: #ffffff;
	}
	.num {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.val {
		word-break: break-all;
		white-space: pre-wrap;
	}
	button.copy {
		font-family: var(--ll-sans);
		font-size: 12px;
		font-weight: 600;
		background: transparent;
		color: var(--ll-chicago-20);
		border: 1px solid var(--ll-chicago-20);
		border-radius: var(--ll-radius);
		min-height: 44px;
		min-width: 44px;
		padding: 4px 12px;
		cursor: pointer;
		flex: none;
	}
	button.copy:hover {
		background: var(--ll-chicago-95);
	}
	button.copy:focus-visible {
		outline: 2px solid var(--ll-london-5);
		outline-offset: 2px;
	}
</style>
