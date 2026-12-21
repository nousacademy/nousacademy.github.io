<script lang="ts">
	import HeadView from '$lib/components/bodymap/HeadView.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { SOURCE_IDS, SOURCE_META } from '$lib/constants/sources';
	import { SITE_URL } from '$lib/seo';

	const description =
		'Explore the human head and face across symbolic anatomy traditions, from the seven gates of Sefer Yetzirah to the senses, brows, brain, and throat.';
	const sources = SOURCE_IDS.filter((id) => SOURCE_META[id].regions.includes('head'));
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: 'Human Head — Symbolic Anatomy Atlas | Nous Academy',
		description,
		url: `${SITE_URL}/human-body/head`,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL },
		about: [
			'Symbolic anatomy',
			'Head and face symbolism',
			'Comparative religion',
			'Esotericism'
		],
		mainEntity: {
			'@type': 'ItemList',
			itemListElement: sources.map((id, index) => ({
				'@type': 'ListItem',
				position: index + 1,
				name: SOURCE_META[id].label,
				url: `${SITE_URL}/human-body/head?source=${id}`
			}))
		}
	};
</script>

<Seo
	title="Human Head — Symbolic Anatomy Atlas | Nous Academy"
	{description}
	path="/human-body/head"
	{jsonLd}
/>

<HeadView />
