import type { Page } from '@sveltejs/kit';
import { goto } from '$app/navigation';
import { PUBLIC_API_BASE } from '$env/static/public';
import type { SourcesResponse } from '$lib/types/sources';
import {
	DEFAULT_LETTER_SYSTEM,
	LETTER_SYSTEMS,
	type LetterSystemId
} from '$lib/magic/letters';

export function getSelectedSource(url: URL): string {
	return url.searchParams.get('source') ?? '';
}

export function getSelectedLetterSystem(url: URL): LetterSystemId {
	const raw = url.searchParams.get('letters');
	// Old links pointing at the former Hebrew system now get Phoenician.
	const id = raw === 'hebrew' ? 'phoenician' : raw;
	return LETTER_SYSTEMS.some((s) => s.id === id)
		? (id as LetterSystemId)
		: DEFAULT_LETTER_SYSTEM;
}

export async function setLettersInUrl(page: Page, system: LetterSystemId) {
	const url = new URL(page.url);
	url.searchParams.set('letters', system);

	await goto(url, {
		replaceState: true,
		keepFocus: true,
		noScroll: true
	});
}

/** The bodymap view a route belongs to. /back is back; everything else is front. */
export function getRegion(pathname: string): 'front' | 'back' {
	return pathname === '/back' ? 'back' : 'front';
}

export async function setSourceInUrl(page: Page, source: string) {
	const url = new URL(page.url);
	url.searchParams.set('source', source);

	await goto(url, {
		replaceState: true,
		keepFocus: true,
		noScroll: true
	});
}

export async function fetchSources(): Promise<SourcesResponse> {
	const res = await fetch(`${PUBLIC_API_BASE}/api/v1/sources`);
	if (!res.ok) return { sources: [] };
	return (await res.json()) as SourcesResponse;
}
