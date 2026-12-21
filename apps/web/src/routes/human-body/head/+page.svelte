<script lang="ts">
	import HeadView from '$lib/components/bodymap/HeadView.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';

	const description =
		'Explore the human head and face across symbolic anatomy traditions, from the seven gates of Sefer Yetzirah to the senses, brows, brain, and throat.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: 'Human Head — Symbolic Anatomy Atlas | Nous Academy',
		description,
		url: `${SITE_URL}/human-body/head`,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL }
	};
</script>

<Seo
	title="Human Head — Symbolic Anatomy Atlas | Nous Academy"
	{description}
	path="/human-body/head"
	{jsonLd}
/>

<HeadView />
