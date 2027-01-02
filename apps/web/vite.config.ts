import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));

const buildDate = new Date().toISOString().slice(0, 10);

export default defineConfig({
	plugins: [sveltekit()],
	define: {
		__SITE_UPDATED__: JSON.stringify(buildDate)
	},
	// bits-ui ships raw .svelte modules; let Vite compile them during SSR.
	ssr: {
		noExternal: ['bits-ui']
	},
	server: {
		// Bind both IPv4 and IPv6 so localhost and 127.0.0.1 both work.
		host: '::',
		// Allow importing apps/shared/sources.ts, the shared source registry.
		fs: {
			allow: ['.', '..', repoRoot]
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
