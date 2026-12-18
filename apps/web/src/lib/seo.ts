export const SITE_URL = 'https://nousacademy.github.io';
export const SITE_NAME = 'Nous Academy';
export const SITE_TAGLINE = 'An atlas of symbolic anatomy';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/img/school-of-athens-hall.jpg`;
export const API_BASE_URL = 'https://bodymap-api.alex-elkan5-6b9.workers.dev';
export const INSTAGRAM_URL = 'https://www.instagram.com/nousacademy/';
export const AUTHOR_HANDLE = '@nousacademy';
/** Date of the last meaningful site/content update (YYYY-MM-DD). */
export const SITE_UPDATED = '2026-12-17';

export const DEFAULT_DESCRIPTION =
	'Explore symbolic anatomy — an interactive atlas mapping the human body as microcosm through classical, philosophical, and esoteric traditions.';

export function absoluteSiteUrl(path = '/'): string {
	if (path.startsWith('http://') || path.startsWith('https://')) return path;
	return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function absoluteAssetUrl(url: string): string {
	if (url.startsWith('http://') || url.startsWith('https://')) return url;
	return `${SITE_URL}${url.startsWith('/') ? url : `/${url}`}`;
}
