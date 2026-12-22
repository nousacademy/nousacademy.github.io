import type { Page } from '@sveltejs/kit';
import { goto } from '$app/navigation';
import { PUBLIC_API_BASE } from '$env/static/public';
import type { SourcesResponse } from '$lib/types/sources';
import { DEFAULT_LETTER_SYSTEM, LETTER_SYSTEMS, type LetterSystemId } from '$lib/magic/letters';

export const MAGIC_SQUARE_SIZES = [3, 4, 5, 6, 7, 8, 9, 10] as const;
export type MagicSquareSize = (typeof MAGIC_SQUARE_SIZES)[number];
export const DEFAULT_MAGIC_SQUARE_SIZE: MagicSquareSize = 3;

export function getSelectedSource(url: URL): string {
	return url.searchParams.get('source') ?? '';
}

export function getSelectedOrder(url: URL): MagicSquareSize {
	const raw = (url.searchParams.get('order') ?? url.searchParams.get('grid'))?.trim();
	if (!raw) return DEFAULT_MAGIC_SQUARE_SIZE;

	const single = raw.match(/^(\d+)$/);
	if (single) {
		const order = Number(single[1]);
		return MAGIC_SQUARE_SIZES.includes(order as MagicSquareSize)
			? (order as MagicSquareSize)
			: DEFAULT_MAGIC_SQUARE_SIZE;
	}

	const match = raw.match(/^(\d+)\s*[x×]\s*(\d+)$/i);
	if (!match) return DEFAULT_MAGIC_SQUARE_SIZE;

	const width = Number(match[1]);
	const height = Number(match[2]);
	return width === height && MAGIC_SQUARE_SIZES.includes(width as MagicSquareSize)
		? (width as MagicSquareSize)
		: DEFAULT_MAGIC_SQUARE_SIZE;
}

export async function setOrderInUrl(page: Page, size: MagicSquareSize) {
	const url = new URL(page.url);
	url.searchParams.delete('grid');
	url.searchParams.set('order', String(size));

	await goto(url, {
		replaceState: true,
		keepFocus: true,
		noScroll: true
	});
}

export function getSelectedLetterSystem(url: URL): LetterSystemId {
	const raw = url.searchParams.get('letters');
	if (raw === 'phoenician') return 'proto-sianitic';
	return LETTER_SYSTEMS.some((s) => s.id === raw) ? (raw as LetterSystemId) : DEFAULT_LETTER_SYSTEM;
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

/** The bodymap view a route belongs to. */
export function getRegion(pathname: string): 'front' | 'back' | 'head' | 'subtle' {
	if (pathname === '/human-body/back') return 'back';
	if (pathname === '/human-body/head') return 'head';
	if (pathname === '/human-body/subtle') return 'subtle';
	return 'front';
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
