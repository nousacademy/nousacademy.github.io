import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	server: {
		// Allow importing apps/shared/sources.ts, the shared source registry.
		fs: {
			allow: ['.', '..']
		},
		proxy: {
			// Forward same-origin /api calls to the local Cloudflare Worker (apps/api)
			'/api': {
				target: 'http://localhost:8787',
				changeOrigin: true
			}
		}
	}
});
