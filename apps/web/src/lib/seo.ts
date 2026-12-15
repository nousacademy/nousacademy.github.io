export const SITE_URL = 'https://nousacademy.github.io';
export const SITE_NAME = 'Nous Academy';
export const SITE_TAGLINE = 'An atlas of symbolic anatomy';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/img/school-of-athens-hall.jpg`;
export const API_BASE_URL = 'https://bodymap-api.alex-elkan5-6b9.workers.dev';

export const DEFAULT_DESCRIPTION =
	'Nous Academy is an interactive atlas of symbolic anatomy — mapping the body as microcosm through Sefer Yetzirah, Plato, Homer, the Egyptian and Tibetan Books of the Dead, Classical Chinese Qigong, Neoplatonism, Pythagorean harmony, Mithraism, Gnosticism, Vedic traditions, and more.';

export function absoluteSiteUrl(path = '/'): string {
	if (path.startsWith('http://') || path.startsWith('https://')) return path;
	return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function absoluteAssetUrl(url: string): string {
	if (url.startsWith('http://') || url.startsWith('https://')) return url;
	return `${SITE_URL}${url.startsWith('/') ? url : `/${url}`}`;
}
