import adapter from '@sveltejs/adapter-static';
import { fileURLToPath } from 'node:url';

const dataDir = fileURLToPath(new URL('../../data', import.meta.url));

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		alias: {
			$data: dataDir
		},
		// Static build for GitHub Pages (user site, served at the domain root).
		// The app is a client-side shell; data comes from PUBLIC_API_BASE.
		adapter: adapter({
			pages: 'build',
			assets: 'build',
			fallback: '404.html',
			precompress: false,
			strict: false
		}),
		// /front and /back are not linked from prerendered HTML (the nav lives
		// inside a closed dialog), so list all routes explicitly.
		prerender: {
			entries: ['*'],
			// /articles/[slug] has no concrete pages until at least one article
			// is published; entries() supplies them once content exists.
			handleUnseenRoutes: 'ignore'
		}
	}
};

export default config;
