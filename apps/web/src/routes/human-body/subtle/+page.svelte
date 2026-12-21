<script lang="ts">
	import SubtleView from '$lib/components/bodymap/SubtleView.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { SOURCE_IDS, SOURCE_META } from '$lib/constants/sources';
	import { SITE_URL } from '$lib/seo';

	const description =
		'Explore the subtle body as one substance at different altitudes — head, chest/diaphragm, and lower-body regions mapped across symbolic anatomy traditions.';
	const sources = SOURCE_IDS.filter((id) => SOURCE_META[id].regions.includes('subtle'));
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: 'Subtle — Symbolic Anatomy Atlas | Nous Academy',
		description,
		url: `${SITE_URL}/human-body/subtle`,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL },
		about: [
			'Subtle body',
			'Symbolic anatomy',
			'Comparative religion',
			'Esotericism'
		],
		mainEntity: {
			'@type': 'ItemList',
			itemListElement: sources.map((id, index) => ({
				'@type': 'ListItem',
				position: index + 1,
				name: SOURCE_META[id].label,
				url: `${SITE_URL}/human-body/subtle?source=${id}`
			}))
		}
	};
</script>

<Seo
	title="Subtle — Symbolic Anatomy Atlas | Nous Academy"
	{description}
	path="/human-body/subtle"
	{jsonLd}
/>

<SubtleView />
