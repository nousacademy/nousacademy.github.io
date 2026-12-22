import { escort } from '$lib/analytics';
import type { BodyEntity, SourceId } from '$lib/types/bodymap';

/** Record which atlas entity (node or region) a visitor selected. */
export function trackEntityView(entity: BodyEntity, source: SourceId) {
	escort('node_view', {
		path: typeof window === 'undefined' ? undefined : window.location.pathname,
		source_id: source,
		entity_id: entity.id,
		entity_type: entity.type,
		entity_title: entity.title.slice(0, 200)
	});
}
