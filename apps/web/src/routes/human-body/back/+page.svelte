<script lang="ts">
	import { BodymapView } from '$lib/components/bodymap';
	import Seo from '$lib/components/Seo.svelte';
	import { BACK_DESCRIPTION, regionJsonLd } from '$lib/bodymapSeo';

	const jsonLd = regionJsonLd('back');
</script>

<Seo
	title="Symbolic Anatomy — Back of the Body | Nous Academy"
	description={BACK_DESCRIPTION}
	path="/human-body/back"
	{jsonLd}
/>

<BodymapView svgPath="/svg/human-body-back.svg" region="back" />
