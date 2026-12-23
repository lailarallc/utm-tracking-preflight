<script>
	// Lailara brand frame (vendored lailara-frame.css v1.6.0): header, main, dark footer.
	let { children } = $props();
</script>

<div class="lailara-page">
	<header class="lailara-header">
		<nav class="lailara-nav-inner" aria-label="Site">
			<a href="https://lailarallc.com" class="lailara-wordmark" target="_blank" rel="noopener">Lailara LLC</a>
			<span class="lailara-tool-name"><a href="/">UTM Check</a></span>
		</nav>
	</header>

	<main class="lailara-main">
		{@render children()}
	</main>

	<footer class="lailara-footer">
		<div class="lailara-footer-inner">
			<p>Built by <a href="https://lailarallc.com" target="_blank" rel="noopener">Lailara LLC</a>: data operations, data and process hygiene, and business intelligence.</p>
			<p class="lailara-footer-note">
				The sample links use example.com and invented campaigns, and they are a synthetic dataset. The rules are
				Google's published GA4 channel rules, pinned and dated. The screen runs in your browser and sends nothing anywhere.
			</p>
		</div>
	</footer>
</div>

<style>
	.lailara-tool-name a {
		color: inherit;
		text-decoration: none;
	}
	.lailara-tool-name a:hover {
		color: var(--ll-hk-25);
	}
</style>
