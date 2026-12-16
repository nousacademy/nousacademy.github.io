import type { BodyEntity } from '$lib/types/bodymap';

type WireHandlers = {
	onSelect?: (entity: BodyEntity) => void;
};

const SVG_NS = 'http://www.w3.org/2000/svg';
const MARKER_RADIUS = 8;
const HIT_RADIUS = 20;
const MARKER_FILL = '#221420';
const MARKER_STROKE = '#c9a86a';
const MARKER_TEXT = '#f0e4c8';

function addTitle(el: SVGElement, label: string) {
	if (el.querySelector(':scope > title')) return;
	const title = document.createElementNS(SVG_NS, 'title');
	title.textContent = label;
	el.appendChild(title);
}

function selectEntity(entity: BodyEntity, handlers: WireHandlers, ev: Event) {
	ev.preventDefault();
	ev.stopPropagation();
	handlers.onSelect?.(entity);
}

function addKeyboardHandler(el: SVGElement, entity: BodyEntity, handlers: WireHandlers) {
	el.addEventListener('keydown', (ev) => {
		const key = (ev as KeyboardEvent).key;
		if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
			selectEntity(entity, handlers, ev);
		}
	});
}

function wireRegion(el: SVGElement, entity: BodyEntity, handlers: WireHandlers) {
	el.setAttribute('role', 'button');
	el.setAttribute('tabindex', '0');
	el.setAttribute('aria-label', entity.title);
	addTitle(el, entity.title);
	el.style.cursor = 'pointer';

	el.addEventListener('mouseenter', () => {
		el.style.opacity = '0.85';
	});
	el.addEventListener('mouseleave', () => {
		el.style.opacity = '1';
	});
	el.addEventListener('focus', () => {
		el.style.stroke = '#7a5c28';
		el.style.strokeWidth = '2';
	});
	el.addEventListener('blur', () => {
		el.style.stroke = '';
		el.style.strokeWidth = '';
	});
	el.addEventListener('click', (ev) => selectEntity(entity, handlers, ev));
	addKeyboardHandler(el, entity, handlers);
}

function wireNode(
	el: SVGElement,
	entity: BodyEntity,
	container: HTMLElement,
	handlers: WireHandlers,
	nodeNumber: number
) {
	el.style.opacity = '0';
	el.style.pointerEvents = 'none';
	el.setAttribute('aria-hidden', 'true');

	const activate = (ev: Event) => selectEntity(entity, handlers, ev);

	if (el instanceof SVGCircleElement) {
		const svg = el.ownerSVGElement ?? container.querySelector('svg');
		if (svg) {
			const cx = Number.parseFloat(el.getAttribute('cx') ?? '0') || 0;
			const cy = Number.parseFloat(el.getAttribute('cy') ?? '0') || 0;

			const marker = document.createElementNS(SVG_NS, 'g');
			marker.setAttribute('class', 'node-marker');
			marker.setAttribute('aria-hidden', 'true');
			marker.style.pointerEvents = 'none';

			const disc = document.createElementNS(SVG_NS, 'circle');
			disc.setAttribute('cx', String(cx));
			disc.setAttribute('cy', String(cy));
			disc.setAttribute('r', String(MARKER_RADIUS));
			disc.style.fill = MARKER_FILL;
			disc.style.stroke = MARKER_STROKE;
			disc.style.strokeWidth = '2';
			disc.style.pointerEvents = 'none';

			const number = document.createElementNS(SVG_NS, 'text');
			number.setAttribute('x', String(cx));
			number.setAttribute('y', String(cy));
			number.setAttribute('text-anchor', 'middle');
			number.setAttribute('dominant-baseline', 'central');
			number.setAttribute('font-size', nodeNumber >= 10 ? '7' : '8.5');
			number.setAttribute('font-weight', '700');
			number.setAttribute('font-family', 'Roboto, system-ui, -apple-system, sans-serif');
			number.style.fill = MARKER_TEXT;
			number.style.pointerEvents = 'none';
			number.textContent = String(nodeNumber);
			marker.appendChild(disc);
			marker.appendChild(number);

			const hit = document.createElementNS(SVG_NS, 'circle');
			hit.setAttribute('class', 'hit-target');
			hit.setAttribute('cx', String(cx));
			hit.setAttribute('cy', String(cy));
			hit.setAttribute('r', String(HIT_RADIUS));
			hit.setAttribute('fill', 'transparent');
			hit.setAttribute('stroke', 'transparent');
			hit.setAttribute('role', 'button');
			hit.setAttribute('tabindex', '0');
			hit.setAttribute('aria-label', entity.title);
			addTitle(hit, entity.title);
			hit.style.pointerEvents = 'all';
			hit.style.cursor = 'pointer';

			const label = document.createElementNS(SVG_NS, 'text');
			label.setAttribute('class', 'node-label');
			label.setAttribute('aria-hidden', 'true');
			const placeLeft = cx > 500;
			label.setAttribute('x', String(placeLeft ? cx - HIT_RADIUS - 6 : cx + HIT_RADIUS + 6));
			label.setAttribute('y', String(cy + 4));
			label.setAttribute('text-anchor', placeLeft ? 'end' : 'start');
			label.textContent = entity.title.split('—')[0].trim();
			label.style.opacity = '0';
			label.style.pointerEvents = 'none';
			label.style.fontSize = '11px';
			label.style.fontFamily = 'Roboto, system-ui, -apple-system, sans-serif';
			label.style.fill = '#1d1a16';
			label.style.stroke = '#fff';
			label.style.strokeWidth = '3px';
			label.style.paintOrder = 'stroke';
			label.style.transition = 'opacity 120ms ease';

			const showLabel = () => {
				label.style.opacity = '1';
				disc.style.stroke = '#c9a86a';
				disc.style.strokeWidth = '3';
			};
			const hideLabel = () => {
				label.style.opacity = '0';
				disc.style.stroke = MARKER_STROKE;
				disc.style.strokeWidth = '2';
			};

			hit.addEventListener('click', activate);
			addKeyboardHandler(hit, entity, handlers);
			hit.addEventListener('mouseenter', showLabel);
			hit.addEventListener('mouseleave', hideLabel);
			hit.addEventListener('focus', showLabel);
			hit.addEventListener('blur', hideLabel);

			svg.appendChild(marker);
			svg.appendChild(label);
			svg.appendChild(hit);
			return;
		}
	}

	// Fallback for non-circle node elements.
	el.style.opacity = '';
	el.style.pointerEvents = 'all';
	el.style.cursor = 'pointer';
	el.style.fill = MARKER_FILL;
	el.style.stroke = MARKER_STROKE;
	el.removeAttribute('aria-hidden');
	el.setAttribute('role', 'button');
	el.setAttribute('tabindex', '0');
	el.setAttribute('aria-label', entity.title);
	addTitle(el, entity.title);
	el.addEventListener('click', activate);
	addKeyboardHandler(el, entity, handlers);
}

export function wireSvg(
	container: HTMLElement,
	byId: Record<string, BodyEntity>,
	handlers: WireHandlers = {}
) {
	const nodeNumbers = new Map<string, number>();
	let nextNodeNumber = 1;
	for (const [id, entity] of Object.entries(byId)) {
		if (entity.type === 'node') nodeNumbers.set(id, nextNodeNumber++);
	}

	// Select anything with a class
	const elements = container.querySelectorAll<SVGElement>('[class]');

	elements.forEach((el) => {
		if (
			el.classList.contains('hit-target') ||
			el.classList.contains('node-label') ||
			el.classList.contains('node-marker')
		) {
			return;
		}
		const classes = Array.from(el.classList);

		// first class that matches an entity id
		const key = classes.find((c) => c in byId);
		if (!key) return;

		const entity = byId[key];

		if (entity.type === 'node') {
			wireNode(el, entity, container, handlers, nodeNumbers.get(key) ?? 0);
		} else {
			wireRegion(el, entity, handlers);
		}
	});
}

/**
 * Clears inline styles + removes event listeners by cloning nodes.
 * Use this when the SVG DOM stays mounted and you re-bind to new data.
 */
export function resetSvg(container: HTMLElement) {
	container
		.querySelectorAll('.hit-target, .node-label, .node-marker')
		.forEach((el) => el.remove());

	// Only touch elements we might have wired (classed hit areas / nodes)
	const els = container.querySelectorAll<SVGElement>('[class]');

	els.forEach((el) => {
		// clear any inline styles you applied
		el.style.fill = '';
		el.style.stroke = '';
		el.style.strokeWidth = '';
		el.style.opacity = '';
		el.style.cursor = '';
		el.style.pointerEvents = '';
		el.removeAttribute('role');
		el.removeAttribute('tabindex');
		el.removeAttribute('aria-label');
		el.removeAttribute('aria-hidden');
		el.querySelector(':scope > title')?.remove();

		// IMPORTANT: remove listeners by replacing node with a clone
		// cloneNode(true) keeps attributes + children, but drops listeners.
		const clone = el.cloneNode(true) as SVGElement;
		el.replaceWith(clone);
	});
}
