<script>
	// Paste box and the four GA4 questions (R1, R2). Held in memory only.
	import { lists } from '$lib/lists.js';

	let { paste = $bindable(), answers = $bindable(), onscreen, onexample, onclear } = $props();
	const GATEWAYS = lists.gateways;
</script>

<form
	class="inputs"
	onsubmit={(e) => {
		e.preventDefault();
		onscreen();
	}}
>
	<div class="field paste">
		<label for="paste">Campaign links</label>
		<textarea
			id="paste"
			bind:value={paste}
			rows="8"
			autocomplete="off"
			spellcheck="false"
			aria-describedby="paste-help"
			placeholder="https://shop.example.com/?utm_source=facebook&utm_medium=paid_social&utm_campaign=spring_sale"
		></textarea>
		<p id="paste-help" class="help">
			One URL per line, or paste a sheet with a header row. The screen reads a column named url, link or landing page,
			and optional spend and channel columns.
		</p>
	</div>

	<fieldset class="questions">
		<legend>Your GA4 property <span class="optional">(optional; the link screen works without it)</span></legend>

		<div class="field">
			<label for="own">Your own domains</label>
			<textarea id="own" bind:value={answers.ownDomains} rows="2" autocomplete="off" spellcheck="false" aria-describedby="own-help"></textarea>
			<p id="own-help" class="help">One per line. Google Ads links landing elsewhere are marked to check.</p>
		</div>

		<div class="field">
			<label for="excl">Referral exclusions already set</label>
			<textarea id="excl" bind:value={answers.exclusions} rows="2" autocomplete="off" spellcheck="false" aria-describedby="excl-help"></textarea>
			<p id="excl-help" class="help">One per line, as listed under Configure tag settings → List unwanted referrals.</p>
		</div>

		<fieldset class="field gateways">
			<legend>Payment or checkout domains your store uses</legend>
			<div class="checks">
				{#each GATEWAYS as g (g)}
					<label class="check"><input type="checkbox" value={g} bind:group={answers.gateways} /> {g}</label>
				{/each}
			</div>
			<label for="other-gw" class="sub">Others, one per line</label>
			<textarea id="other-gw" bind:value={answers.otherGateways} rows="2" autocomplete="off" spellcheck="false"></textarea>
		</fieldset>

		<fieldset class="field">
			<legend>Google Ads auto-tagging</legend>
			<div class="radios">
				<label class="check"><input type="radio" name="at" value="on" bind:group={answers.autoTagging} /> On</label>
				<label class="check"><input type="radio" name="at" value="off" bind:group={answers.autoTagging} /> Off</label>
				<label class="check"><input type="radio" name="at" value="not sure" bind:group={answers.autoTagging} /> Not sure</label>
			</div>
		</fieldset>
	</fieldset>

	<div class="actions">
		<button type="submit" class="primary">Screen links</button>
		<button type="button" class="secondary" onclick={onexample}>Load example</button>
		<button type="button" class="link" onclick={onclear}>Clear</button>
	</div>
</form>

<style>
	.inputs {
		display: grid;
		grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		/* Row 1 holds the paste box at its own height; row 2 takes the rest of the questions column. */
		grid-template-rows: auto 1fr;
		gap: var(--ll-space-lg) var(--ll-space-xl);
	}
	/* Desktop: the buttons sit under the paste box, so Screen links and Load example are above the fold
	   at 1440 (Max audit, 2026-12-12); the questions column runs down the right beside both. */
	.paste {
		grid-column: 1;
		grid-row: 1;
	}
	.questions {
		grid-column: 2;
		grid-row: 1 / span 2;
	}
	.actions {
		grid-column: 1;
		grid-row: 2;
		align-self: start;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--ll-space-base);
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: var(--ll-space-xs);
		margin: 0 0 20px;
	}
	label,
	legend {
		font-family: var(--ll-sans);
		font-size: 14px;
		font-weight: 600;
		color: var(--ll-london-20);
	}
	fieldset {
		border: 0;
		margin: 0;
		padding: 0;
		min-width: 0;
	}
	.questions > legend {
		margin-bottom: var(--ll-space-base);
		padding: 0;
	}
	.optional {
		font-weight: 400;
		color: var(--ll-london-35);
	}
	textarea {
		font-family: var(--ll-sans);
		font-size: 15px;
		color: var(--ll-london-20);
		background: #ffffff;
		border: 1px solid var(--ll-london-85);
		border-radius: var(--ll-radius);
		padding: 8px 12px;
		resize: vertical;
		min-height: 100px;
		width: 100%;
		box-sizing: border-box;
	}
	.paste textarea {
		min-height: 260px;
		font-size: 14px;
	}
	.questions textarea {
		min-height: 64px;
	}
	textarea:hover {
		border-color: var(--ll-london-40);
	}
	textarea:focus {
		outline: none;
		border: 2px solid var(--ll-chicago-20);
		padding: 7px 11px;
	}
	.help {
		font-size: 12px;
		color: var(--ll-london-35);
		margin: 0;
		max-width: var(--ll-body-max-width-narrow);
	}
	.checks {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
		gap: 0 var(--ll-space-base);
		margin: var(--ll-space-xs) 0 var(--ll-space-sm);
	}
	.radios {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--ll-space-lg);
	}
	.check {
		font-weight: 400;
		font-size: 15px;
		display: flex;
		align-items: center;
		gap: var(--ll-space-sm);
		min-height: 44px;
		cursor: pointer;
		word-break: break-all;
	}
	.check input {
		width: 18px;
		height: 18px;
		margin: 0;
		flex: none;
		accent-color: var(--ll-chicago-20);
	}
	.sub {
		font-weight: 400;
	}
	button {
		font-family: var(--ll-sans);
		font-size: 14px;
		font-weight: 600;
		border-radius: var(--ll-radius);
		min-height: 44px;
		padding: 8px 20px;
		cursor: pointer;
	}
	.primary {
		background: var(--ll-chicago-20);
		color: #ffffff;
		border: 0;
	}
	.primary:hover {
		background: var(--ll-chicago-10);
	}
	.secondary {
		background: transparent;
		color: var(--ll-chicago-20);
		border: 1px solid var(--ll-chicago-20);
	}
	.secondary:hover {
		background: var(--ll-chicago-95);
	}
	.link {
		background: transparent;
		border: 0;
		color: var(--ll-london-20);
		text-decoration: underline;
		padding: 8px 4px;
		font-weight: 400;
	}
	.link:hover {
		color: var(--ll-chicago-20);
	}
	button:focus-visible,
	input:focus-visible {
		outline: 2px solid var(--ll-london-5);
		outline-offset: 2px;
	}
	@media (max-width: 640px) {
		.inputs {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: none;
		}
		/* One column: back to source order (paste, questions, buttons). */
		.paste,
		.questions,
		.actions {
			grid-column: auto;
			grid-row: auto;
		}
		.paste textarea {
			min-height: 200px;
		}
		.checks {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.check {
			font-size: 14px;
		}
	}
</style>
