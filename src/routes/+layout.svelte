<script>
	// Lailara brand frame (vendored lailara-frame.css v1.5.1). Header + main + dark footer.
	let { children } = $props();
</script>

<div class="lailara-page">
	<header class="lailara-header">
		<nav class="lailara-nav-inner">
			<a href="https://lailarallc.com" class="lailara-wordmark" target="_blank" rel="noopener">Lailara LLC</a>
			<span class="lailara-tool-name">Tracking Preflight</span>
		</nav>
	</header>

	<main class="lailara-main">
		{@render children()}
	</main>

	<footer class="lailara-footer">
		<div class="lailara-footer-inner">
			<p>Built by <a href="https://lailarallc.com" target="_blank" rel="noopener">Lailara LLC</a> — data hygiene and process hygiene across CPG retail and deduction data, campaign and web analytics, and rebate and incentive payouts.</p>
			<p class="lailara-footer-note">
				The example links use example.com and invented campaigns. Not a client. The rules are Google's published
				GA4 channel rules, pinned and dated; the screen runs in your browser and sends nothing anywhere.
			</p>
		</div>
	</footer>
</div>
