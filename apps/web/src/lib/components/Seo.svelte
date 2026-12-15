<script lang="ts">
	import { DEFAULT_OG_IMAGE, SITE_NAME, absoluteAssetUrl, absoluteSiteUrl } from '$lib/seo';

	export let title: string;
	export let description = '';
	export let path = '/';
	export let image = DEFAULT_OG_IMAGE;
	export let imageAlt = 'Raphael’s School of Athens — Nous Academy';
	export let type = 'website';
	export let noindex = false;
	export let jsonLd: Record<string, unknown> | null = null;

	$: canonical = absoluteSiteUrl(path);
	$: imageUrl = absoluteAssetUrl(image);
	$: jsonLdText = jsonLd ? JSON.stringify(jsonLd).replace(/</g, '\\u003c') : '';
</script>

<svelte:head>
	<title>{title}</title>
	{#if description}
		<meta name="description" content={description} />
	{/if}
	{#if noindex}
		<meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
		<meta name="googlebot" content="noindex, nofollow" />
	{:else}
		<link rel="canonical" href={canonical} />
		<meta property="og:site_name" content={SITE_NAME} />
		<meta property="og:title" content={title} />
		{#if description}
			<meta property="og:description" content={description} />
			<meta name="twitter:description" content={description} />
		{/if}
		<meta property="og:url" content={canonical} />
		<meta property="og:type" content={type} />
		<meta property="og:image" content={imageUrl} />
		<meta property="og:image:alt" content={imageAlt} />
		<meta name="twitter:card" content="summary_large_image" />
		<meta name="twitter:title" content={title} />
		<meta name="twitter:image" content={imageUrl} />
		{#if jsonLdText}
			{@html `<script type="application/ld+json">${jsonLdText}</script>`}
		{/if}
	{/if}
</svelte:head>
