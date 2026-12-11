import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	// bits-ui ships raw .svelte modules; let Vite compile them during SSR.
	ssr: {
		noExternal: ['bits-ui']
	},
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
