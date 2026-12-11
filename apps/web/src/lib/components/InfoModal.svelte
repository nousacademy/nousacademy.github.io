<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import type { BodyEntity } from '$lib/types/bodymap';

	export let entity: BodyEntity;
	export let onClose: () => void;

	let dialogEl: HTMLDivElement | null = null;
	let closeEl: HTMLButtonElement | null = null;
	let previouslyFocused: Element | null = null;
	let previousOverflow = '';

	onMount(() => {
		previouslyFocused = document.activeElement;
		previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		closeEl?.focus();
	});

	onDestroy(() => {
		document.body.style.overflow = previousOverflow;
		if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
	});

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.stopPropagation();
			onClose();
			return;
		}

		// keep focus inside the dialog
		if (e.key !== 'Tab' || !dialogEl) return;
		const focusable = dialogEl.querySelectorAll<HTMLElement>(
			'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
		);
		if (focusable.length === 0) return;

		const first = focusable[0];
		const last = focusable[focusable.length - 1];

		if (e.shiftKey && document.activeElement === first) {
			e.preventDefault();
			last.focus();
		} else if (!e.shiftKey && document.activeElement === last) {
			e.preventDefault();
			first.focus();
		}
	}
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="modal-backdrop" role="presentation" on:click|self={onClose}>
	<div
		class="modal"
		role="dialog"
		aria-modal="true"
		aria-labelledby="info-modal-title"
		aria-describedby="info-modal-desc"
		tabindex="-1"
		bind:this={dialogEl}
	>
		<button class="modal-close" bind:this={closeEl} on:click={onClose} aria-label="Close info panel">
			✕
		</button>

		<h2 id="info-modal-title" class="modal-title">{entity.title}</h2>

		{#if entity.tags?.length}
			<div class="modal-tags">
				{#each entity.tags as tag}
					<span class="modal-tag">{tag}</span>
				{/each}
			</div>
		{/if}

		<p id="info-modal-desc" class="modal-desc">{entity.description}</p>
	</div>
</div>

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		z-index: 1000;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 16px;
		background: rgba(0, 0, 0, 0.55);
		animation: backdrop-in 160ms ease-out;
	}

	.modal {
		position: relative;
		width: min(560px, 100%);
		max-height: min(85vh, 720px);
		overflow: auto;
		background: #fff;
		color: #222;
		border-radius: 16px;
		padding: 28px 28px 24px;
		box-shadow: 0 24px 64px rgba(0, 0, 0, 0.28);
		animation: modal-in 180ms ease-out;
	}

	.modal-close {
		position: absolute;
		top: 12px;
		right: 12px;
		width: 36px;
		height: 36px;
		display: grid;
		place-items: center;
		border: none;
		border-radius: 50%;
		background: transparent;
		color: #555;
		font-size: 18px;
		line-height: 1;
		cursor: pointer;
		transition: background 120ms ease;
	}

	.modal-close:hover,
	.modal-close:focus-visible {
		background: #f2f2f2;
		color: #111;
		outline: none;
	}

	.modal-title {
		margin: 0 40px 0 0;
		font-size: 22px;
		line-height: 1.25;
	}

	.modal-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 14px 0 0;
	}

	.modal-tag {
		font-size: 12px;
		padding: 4px 10px;
		border-radius: 999px;
		background: #f4f4f4;
		border: 1px solid #e6e6e6;
		color: #333;
	}

	.modal-desc {
		margin: 16px 0 0;
		line-height: 1.6;
		color: #222;
	}

	@keyframes backdrop-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes modal-in {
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
		.modal-backdrop,
		.modal {
			animation: none;
		}
	}
</style>
