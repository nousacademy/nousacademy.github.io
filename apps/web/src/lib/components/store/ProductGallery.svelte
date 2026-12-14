<script lang="ts">
	import { resolveImageUrl } from '$lib/store/api';
	import type { ProductImage } from '$lib/store/types';

	export let images: ProductImage[];
	export let name: string;

	let active = 0;

	$: current = images[active] ?? images[0];
</script>

<div class="gallery">
	<div class="media">
		{#if current}
			<img src={resolveImageUrl(current.url)} alt={current.alt} />
		{/if}
	</div>

	{#if images.length > 1}
		<div class="thumbs">
			{#each images as image, index}
				<button
					type="button"
					class="thumb"
					class:is-active={index === active}
					aria-label={`Show image ${index + 1} of ${name}`}
					aria-pressed={index === active}
					on:click={() => (active = index)}
				>
					<img src={resolveImageUrl(image.url)} alt="" />
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.gallery {
		min-width: 0;
	}

	.media {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #f4f1ea;
		border-radius: 12px;
		overflow: hidden;
		aspect-ratio: 1;
	}

	.media img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.thumbs {
		display: flex;
		gap: 8px;
		margin-top: 10px;
	}

	.thumb {
		width: 56px;
		height: 56px;
		padding: 0;
		border: 1px solid #e0dbd2;
		border-radius: 8px;
		overflow: hidden;
		background: #f4f1ea;
		cursor: pointer;
	}

	.thumb img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.thumb.is-active {
		border-color: #1d1a16;
	}

	.thumb:focus-visible {
		outline: 2px solid #1d1a16;
		outline-offset: 2px;
	}
</style>
