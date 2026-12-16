/** Turn a raw dataset/article tag into a readable label, e.g.
 *  `source:sefer_yetzirah` → `Source: Sefer Yetzirah`,
 *  `comparative-religion` → `Comparative Religion`.
 */
export function humanizeTag(tag: string): string {
	const raw = tag.trim();
	if (!raw) return '';

	const colon = raw.indexOf(':');
	const namespace = colon > -1 ? raw.slice(0, colon) : '';
	const value = colon > -1 ? raw.slice(colon + 1) : raw;

	const format = (part: string) =>
		part
			.replace(/[_-]+/g, ' ')
			.replace(/\s+/g, ' ')
			.trim()
			.split(' ')
			.filter(Boolean)
			.map((word) => {
				if (/^\d+(?::\d+)?$/.test(word)) return word;
				if (/^4q\d+$/i.test(word)) return `4Q${word.slice(2)}`;
				return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
			})
			.join(' ');

	const valueLabel = format(value);
	return namespace ? `${format(namespace)}: ${valueLabel}` : valueLabel;
}
