import { writable } from 'svelte/store';
import type { SourceId } from '$lib/types/bodymap';

/**
 * Product default used before the user picks a knowledge set.
 * Source ids themselves live in apps/shared/sources.ts and are re-exported
 * through $lib/constants/sources.
 */
export const DEFAULT_SOURCE: SourceId = 'sefer_yetzirah';

export const bodymapSource = writable<SourceId>(DEFAULT_SOURCE);
