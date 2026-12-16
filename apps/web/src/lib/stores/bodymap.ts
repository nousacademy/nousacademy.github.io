import { writable } from 'svelte/store';
import type { SourceId } from '$lib/types/bodymap';

/**
 * Currently selected knowledge set. Null until the user picks one (or arrives
 * with a valid ?source= query), so no hotspots are shown on initial load.
 * Source ids themselves live in apps/shared/sources.ts and are re-exported
 * through $lib/constants/sources.
 */
export const bodymapSource = writable<SourceId | null>(null);
