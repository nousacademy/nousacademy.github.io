import type { BodyEntity } from '$lib/types/bodymap';

type WireHandlers = {
	onSelect?: (entity: BodyEntity) => void;
};

const SVG_NS = 'http://www.w3.org/2000/svg';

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
		el.style.stroke = '#5e35b1';
		el.style.strokeWidth = '2';
	});
	el.addEventListener('blur', () => {
		el.style.stroke = '';
		el.style.strokeWidth = '';
	});
	el.addEventListener('click', (ev) => selectEntity(entity, handlers, ev));
	addKeyboardHandler(el, entity, handlers);
}

function wireNode(el: SVGElement, entity: BodyEntity, container: HTMLElement, handlers: WireHandlers) {
	el.style.fill = 'white';
	el.style.stroke = '#646464';
	el.style.pointerEvents = 'none';
	el.setAttribute('aria-hidden', 'true');

	const activate = (ev: Event) => selectEntity(entity, handlers, ev);

	if (el instanceof SVGCircleElement) {
		const svg = el.ownerSVGElement ?? container.querySelector('svg');
		if (svg) {
			const radius = Number.parseFloat(el.getAttribute('r') ?? '0') || 0;
			const hit = document.createElementNS(SVG_NS, 'circle');
			hit.setAttribute('class', 'hit-target');
			hit.setAttribute('cx', el.getAttribute('cx') ?? '0');
			hit.setAttribute('cy', el.getAttribute('cy') ?? '0');
			hit.setAttribute('r', String(Math.max(20, radius)));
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
			const cx = Number.parseFloat(el.getAttribute('cx') ?? '0') || 0;
			const cy = Number.parseFloat(el.getAttribute('cy') ?? '0') || 0;
			const placeLeft = cx > 500;
			label.setAttribute('x', String(placeLeft ? cx - Math.max(radius, 20) - 6 : cx + Math.max(radius, 20) + 6));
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
			};
			const hideLabel = () => {
				label.style.opacity = '0';
			};

			hit.addEventListener('click', activate);
			addKeyboardHandler(hit, entity, handlers);
			hit.addEventListener('mouseenter', () => {
				el.style.opacity = '0.85';
				showLabel();
			});
			hit.addEventListener('mouseleave', () => {
				el.style.opacity = '1';
				hideLabel();
			});
			hit.addEventListener('focus', () => {
				el.style.stroke = '#5e35b1';
				el.style.strokeWidth = '2';
				showLabel();
			});
			hit.addEventListener('blur', () => {
				el.style.stroke = '#646464';
				el.style.strokeWidth = '';
				hideLabel();
			});

			svg.appendChild(hit);
			svg.appendChild(label);
			return;
		}
	}

	// Fallback for non-circle node elements.
	el.style.pointerEvents = 'all';
	el.style.cursor = 'pointer';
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
	// Select anything with a class
	const elements = container.querySelectorAll<SVGElement>('[class]');

	elements.forEach((el) => {
		if (el.classList.contains('hit-target')) return;
		const classes = Array.from(el.classList);

		// first class that matches an entity id
		const key = classes.find((c) => c in byId);
		if (!key) return;

		const entity = byId[key];

		if (entity.type === 'node') {
			wireNode(el, entity, container, handlers);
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
	container.querySelectorAll('.hit-target, .node-label').forEach((el) => el.remove());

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
