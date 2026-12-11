import { getBodymapCollection } from '$lib/api/bodymap';
import { buildLookups } from '$lib/bodymap/helpers';
import { resetSvg, wireSvg } from '$lib/bodymap/svg';

import type { BodyEntity, RegionId, SourceId } from '$lib/types/bodymap';

export async function bindBodymapSvg(
	container: HTMLDivElement,
	svgHtml: string,
	source: SourceId,
	region: RegionId,
	onSelect: (entity: BodyEntity) => void
) {
	if (!container || !svgHtml) return;

	const collection = await getBodymapCollection(source, region);
	const { byId } = buildLookups(collection);

	resetSvg(container);
	wireSvg(container, byId, { onSelect });
}
