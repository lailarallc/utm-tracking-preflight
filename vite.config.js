import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	// vendor/ sits beside src/ and is read with ?raw at build time.
	server: { fs: { allow: ['vendor'] } }
});
