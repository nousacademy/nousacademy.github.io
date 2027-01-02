import type { Aspect, Placement } from './thema';

const CX = 320;
const CY = 320;
const R = 242;
const GOLD = '#f0d060';
const PLUM = '#221420';
const GLYPH_FONT =
	"'Apple Symbols', 'Segoe UI Symbol', 'Noto Sans Symbols 2', 'DejaVu Sans', serif";
const SERIF_FONT =
	"'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif";

const ASPECT_OPACITY: Record<string, number> = {
	conjunction: 0.9,
	opposition: 0.9,
	trine: 0.55,
	square: 0.55,
	sextile: 0.35
};

function polar(radius: number, angleDeg: number): { x: number; y: number } {
	const a = (angleDeg * Math.PI) / 180;
	return { x: CX + radius * Math.cos(a), y: CY + radius * Math.sin(a) };
}

function f(n: number): string {
	return n.toFixed(2);
}

function longitudeAngle(lon: number): number {
	return 180 + lon;
}

/** Render the chart sigil as a standalone SVG string (same geometry as the page view). */
export function buildThemaSigilSvg(
	planets: Placement[],
	ascendant: number,
	aspects: Aspect[]
): string {
	const points = planets.map((p) => {
		const pt = polar(R, longitudeAngle(p.longitude));
		return { placement: p, x: pt.x, y: pt.y };
	});
	const byKey = new Map(points.map((p) => [p.placement.key, p]));
	const lines = aspects
		.map((aspect) => {
			const a = byKey.get(aspect.a);
			const b = byKey.get(aspect.b);
			if (!a || !b) return '';
			return `<line x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y)}" stroke="${GOLD}" stroke-width="1.5" opacity="${ASPECT_OPACITY[aspect.type] ?? 0.35}" />`;
		})
		.join('');

	const planetMarkup = points
		.map(
			(p) =>
				`<circle cx="${f(p.x)}" cy="${f(p.y)}" r="2.4" fill="${GOLD}" />` +
				`<text x="${f(p.x)}" y="${f(p.y)}" text-anchor="middle" dominant-baseline="central" font-family="${GLYPH_FONT}" font-size="19" fill="${GOLD}" stroke="${PLUM}" stroke-width="2.6" paint-order="stroke">${p.placement.glyph}</text>` +
				(p.placement.retrograde
					? `<text x="${f(p.x + 9)}" y="${f(p.y - 7)}" text-anchor="middle" dominant-baseline="central" font-family="${SERIF_FONT}" font-size="8" font-weight="700" fill="${GOLD}">℞</text>`
					: '')
		)
		.join('');

	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" width="640" height="640">
<rect x="0" y="0" width="640" height="640" fill="${PLUM}" />
<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="${GOLD}" stroke-width="1.6" />
${lines}
${planetMarkup}
</svg>`;
}

/** Render the sigil to a 1080×1080 PNG and return raw base64 (no data URL prefix). */
export async function renderThemaSigilPngBase64(
	planets: Placement[],
	ascendant: number,
	aspects: Aspect[]
): Promise<string> {
	if (typeof document === 'undefined') return '';
	const svg = buildThemaSigilSvg(planets, ascendant, aspects);
	const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
	const url = URL.createObjectURL(svgBlob);
	try {
		const img = new Image();
		img.decoding = 'sync';
		await new Promise<void>((resolve, reject) => {
			img.onload = () => resolve();
			img.onerror = () => reject(new Error('Could not render the sigil image.'));
			img.src = url;
		});
		const size = 1080;
		const canvas = document.createElement('canvas');
		canvas.width = size;
		canvas.height = size;
		const ctx = canvas.getContext('2d');
		if (!ctx) throw new Error('Canvas is unavailable in this browser.');
		ctx.fillStyle = PLUM;
		ctx.fillRect(0, 0, size, size);
		ctx.drawImage(img, 0, 0, size, size);
		const dataUrl = canvas.toDataURL('image/png');
		const comma = dataUrl.indexOf(',');
		return comma >= 0 ? dataUrl.slice(comma + 1) : '';
	} finally {
		URL.revokeObjectURL(url);
	}
}
