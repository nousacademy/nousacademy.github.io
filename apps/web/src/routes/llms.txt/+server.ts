import llmsTemplate from '$lib/llms-template.txt?raw';
import { SITE_UPDATED } from '$lib/seo';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	return new Response(llmsTemplate.replaceAll('{{SITE_UPDATED}}', SITE_UPDATED), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
};
