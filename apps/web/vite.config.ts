import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	// bits-ui ships raw .svelte modules; let Vite compile them during SSR.
	ssr: {
		noExternal: ['bits-ui']
	},
	server: {
		// Bind both IPv4 and IPv6 so localhost and 127.0.0.1 both work.
		host: '::',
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
