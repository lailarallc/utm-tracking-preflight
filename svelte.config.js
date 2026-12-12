import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
export default {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter(),
		// RULES R21. SvelteKit hashes its own inline boot script into a meta CSP.
		// static/_headers repeats the non-script directives and adds frame-ancestors,
		// which a meta CSP cannot carry. Both policies are enforced together.
		csp: {
			mode: 'hash',
			directives: {
				'default-src': ['self'],
				'script-src': ['self'],
				'style-src': ['self'],
				// SvelteKit's route announcer carries one fixed style attribute; allow that
				// exact string and no other. tests/privacy.test.mjs fails on any CSP error,
				// so a SvelteKit upgrade that changes it is caught.
				'style-src-attr': ['unsafe-hashes', 'sha256-S8qMpvofolR8Mpjy4kQvEm7m1q8clzU4dfDH0AmvZjo='],
				'img-src': ['self'],
				'font-src': ['self'],
				'connect-src': ['none'],
				'form-action': ['none'],
				'base-uri': ['none'],
				'object-src': ['none']
			}
		}
	}
};
