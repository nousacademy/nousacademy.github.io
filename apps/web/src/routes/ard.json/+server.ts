import { ARD_MANIFEST } from '$lib/ard';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () =>
	new Response(JSON.stringify(ARD_MANIFEST, null, 2), {
		headers: { 'Content-Type': 'application/ard+json; charset=utf-8' }
	});
