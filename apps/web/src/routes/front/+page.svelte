<script lang="ts">
	import { BodymapView } from '$lib/components/bodymap';
	import Seo from '$lib/components/Seo.svelte';
	import { FRONT_DESCRIPTION, regionJsonLd } from '$lib/bodymapSeo';

	const jsonLd = regionJsonLd('front');
</script>

<Seo
	title="Symbolic Anatomy — Front of the Body | Nous Academy"
	description={FRONT_DESCRIPTION}
	path="/front"
	image="/img/school-of-athens-hall.jpg"
	{jsonLd}
/>

<BodymapView svgPath="/svg/human-body-front.svg" region="front" />
