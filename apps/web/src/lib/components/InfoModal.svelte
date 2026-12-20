<script lang="ts">
	import { Dialog } from 'bits-ui';
	import CloseIcon from '$lib/components/CloseIcon.svelte';
	import { humanizeTag } from '$lib/tags';

	interface InfoItem {
		label: string;
		text: string;
	}

	interface InfoSection {
		label: string;
		text?: string;
		items?: InfoItem[];
	}

	interface InfoContent {
		title: string;
		description: string;
		tags?: string[];
		sections?: InfoSection[];
	}

	export let entity: InfoContent;
	export let onClose: () => void;
</script>

<Dialog.Root
	open={true}
	onOpenChange={(open) => {
		if (!open) onClose();
	}}
>
	<Dialog.Portal>
		<Dialog.Overlay class="modal-backdrop" />
		<Dialog.Content
			class="modal"
			aria-labelledby="info-modal-title"
			aria-describedby="info-modal-desc"
		>
			<Dialog.Close class="modal-close" aria-label="Close info panel">
				<CloseIcon />
			</Dialog.Close>

			<Dialog.Title id="info-modal-title" level={2} class="modal-title">
				{entity.title}
			</Dialog.Title>

			{#if entity.tags?.length}
				<div class="modal-tags">
					{#each entity.tags as tag}
						<span class="modal-tag">{humanizeTag(tag)}</span>
					{/each}
				</div>
			{/if}

			<Dialog.Description id="info-modal-desc" class="modal-desc">
				{entity.description}
			</Dialog.Description>

			{#each entity.sections ?? [] as section}
				<section class="modal-section">
					<h3 class="modal-section-label">{section.label}</h3>
					{#if section.text}
						<p class="modal-section-text">{section.text}</p>
					{/if}
					{#each section.items ?? [] as item}
						<h4 class="modal-sub-label">{item.label}</h4>
						<p class="modal-sub-text">{item.text}</p>
					{/each}
				</section>
			{/each}
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>

<style>
	:global(.modal-backdrop) {
		position: fixed;
		inset: 0;
		z-index: 1000;
		background: rgba(0, 0, 0, 0.55);
		animation: backdrop-in 160ms ease-out;
	}

	:global(.modal) {
		position: fixed;
		inset: 0;
		z-index: 1001;
		box-sizing: border-box;
		width: min(560px, calc(100vw - 32px));
		height: fit-content;
		max-height: min(85vh, 720px);
		margin: auto;
		overflow: auto;
		background: #fff;
		color: #222;
		border-radius: 16px;
		padding: 28px 28px 24px;
		box-shadow: 0 24px 64px rgba(0, 0, 0, 0.28);
		animation: modal-in 180ms ease-out;
	}

	:global(.modal-close) {
		position: absolute;
		top: 12px;
		right: 12px;
		box-sizing: border-box;
		width: 36px;
		height: 36px;
		padding: 0;
		margin: 0;
		display: block;
		-webkit-appearance: none;
		appearance: none;
		border: none;
		border-radius: 50%;
		background: transparent;
		color: #555;
		cursor: pointer;
		transition: background 120ms ease;
	}

	:global(.modal-close svg) {
		position: absolute;
		top: 50%;
		left: 50%;
		width: 14px;
		height: 14px;
		transform: translate(-50%, -50%);
		pointer-events: none;
	}

	:global(.modal-close:hover),
	:global(.modal-close:focus-visible) {
		background: #f2f2f2;
		color: #111;
		outline: none;
	}

	:global(.modal-title) {
		margin: 0 40px 0 0;
		font-family: 'Proto-Sianitic Display', 'Proto-Sianitic', 'Times New Roman', serif;
		font-size: 22px;
		line-height: 1.25;
	}

	:global(.modal-tags) {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 14px 0 0;
	}

	:global(.modal-tag) {
		font-family: 'Proto-Sianitic Display', 'Proto-Sianitic', 'Times New Roman', serif;
		font-size: 12px;
		padding: 4px 10px;
		border-radius: 999px;
		background: #f4f4f4;
		border: 1px solid #e6e6e6;
		color: #333;
	}

	:global(.modal-desc) {
		margin: 16px 0 0;
		line-height: 1.6;
		color: #222;
	}

	:global(.modal-section) {
		margin-top: 16px;
		padding-top: 14px;
		border-top: 1px solid #eee;
	}

	:global(.modal-section-label) {
		margin: 0 0 6px;
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: #777;
	}

	:global(.modal-section-text) {
		margin: 0;
		line-height: 1.6;
		color: #222;
		white-space: pre-line;
	}

	:global(.modal-sub-label) {
		margin: 14px 0 3px;
		font-size: 13px;
		font-weight: 600;
		color: #444;
	}

	:global(.modal-sub-label:first-of-type) {
		margin-top: 8px;
	}

	:global(.modal-sub-text) {
		margin: 0;
		line-height: 1.6;
		color: #222;
	}

	@keyframes -global-backdrop-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes -global-modal-in {
		from {
			opacity: 0;
			transform: translateY(8px) scale(0.97);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.modal-backdrop),
		:global(.modal) {
			animation: none;
		}
	}
</style>
