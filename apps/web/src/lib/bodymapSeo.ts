import { SOURCE_IDS, SOURCE_META, type SourceId } from '$lib/constants/sources';
import { SITE_URL } from '$lib/seo';

export const FRONT_DESCRIPTION =
	'Explore symbolic anatomy — front of the body. Click marked regions to read how Sefer Yetzirah, Plato, Homer, the Orphic and Dionysian traditions, the Egyptian and Tibetan Books of the Dead, Qigong, Neoplatonism, Pythagorean harmony, Mithraism, Gnosticism, and Vedic traditions map the body as microcosm.';

export const BACK_DESCRIPTION =
	'Explore symbolic anatomy — back of the body. Read correspondences from Sefer Yetzirah, Plato’s Phaedrus, Hekhalot literature, the Egyptian and Tibetan Books of the Dead, Classical Chinese Qigong, Neoplatonism, and the Vedic central axis.';

export function sourcesForRegion(region: 'front' | 'back'): SourceId[] {
	return SOURCE_IDS.filter((id) => SOURCE_META[id].regions.includes(region));
}

export function regionJsonLd(region: 'front' | 'back') {
	const label = region === 'front' ? 'Front of the Body' : 'Back of the Body';
	const sources = sourcesForRegion(region);
	return {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: `${label} — Symbolic Anatomy Atlas | Nous Academy`,
		description: region === 'front' ? FRONT_DESCRIPTION : BACK_DESCRIPTION,
		url: `${SITE_URL}/human-body/${region}`,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL },
		about: [
			'Symbolic anatomy',
			'Body symbolism',
			'Comparative religion',
			'Esotericism',
			'Philosophical anthropology'
		],
		mainEntity: {
			'@type': 'ItemList',
			itemListElement: sources.map((id, index) => ({
				'@type': 'ListItem',
				position: index + 1,
				name: SOURCE_META[id].label,
				url: `${SITE_URL}/human-body/${region}?source=${id}`
			}))
		}
	};
}
