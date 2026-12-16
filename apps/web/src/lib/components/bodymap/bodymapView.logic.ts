import { getBodymapCollection } from '$lib/api/bodymap';
import { buildLookups } from '$lib/bodymap/helpers';
import { resetSvg, wireSvg } from '$lib/bodymap/svg';

import type { BodymapCollection, BodyEntity, RegionId, SourceId } from '$lib/types/bodymap';

export async function bindBodymapSvg(
	container: HTMLDivElement,
	svgHtml: string,
	source: SourceId,
	region: RegionId,
	onSelect: (entity: BodyEntity) => void
): Promise<BodymapCollection | null> {
	if (!container || !svgHtml) return null;

	const collection = await getBodymapCollection(source, region);
	const { byId } = buildLookups(collection);

	// Older cached copies of the front SVG lack a viewBox; without one the
	// CSS width/auto-height scaling crops the figure instead of resizing it.
	const svgEl = container.querySelector('svg');
	if (svgEl && !svgEl.getAttribute('viewBox')) {
		const width = Number.parseFloat(svgEl.getAttribute('width') ?? '');
		const height = Number.parseFloat(svgEl.getAttribute('height') ?? '');
		if (width > 0 && height > 0) {
			svgEl.setAttribute('viewBox', `0 0 ${width} ${height}`);
		}
	}

	resetSvg(container);
	wireSvg(container, byId, { onSelect });
	return collection;
}
