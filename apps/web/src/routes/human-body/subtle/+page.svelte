<script lang="ts">
	import SubtleView from '$lib/components/bodymap/SubtleView.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';

	const description =
		'Explore the subtle body across symbolic anatomy traditions — the luminous body of breath, channels, and centers beyond the gross anatomical front, back, and head views.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: 'Subtle — Symbolic Anatomy Atlas | Nous Academy',
		description,
		url: `${SITE_URL}/human-body/subtle`,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL }
	};
</script>

<Seo
	title="Subtle — Symbolic Anatomy Atlas | Nous Academy"
	{description}
	path="/human-body/subtle"
	{jsonLd}
/>

<SubtleView />
