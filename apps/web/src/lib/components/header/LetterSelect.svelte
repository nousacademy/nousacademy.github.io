<script lang="ts">
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import { get } from 'svelte/store';

	import {
		DEFAULT_LETTER_SYSTEM,
		LETTER_SYSTEMS,
		type LetterSystemId
	} from '$lib/magic/letters';
	import { getSelectedLetterSystem, setLettersInUrl } from './header.logic';

	let selected: LetterSystemId = DEFAULT_LETTER_SYSTEM;

	// searchParams is unavailable during prerendering; read it on the client.
	$: if (browser) selected = getSelectedLetterSystem($page.url);

	function onChange(e: Event) {
		setLettersInUrl(get(page), (e.target as HTMLSelectElement).value as LetterSystemId);
	}
</script>

<div class="source-control">
	<label class="source-label" for="letter-system-select">Numerals</label>
	<select
		id="letter-system-select"
		class="source-select"
		on:change={onChange}
		bind:value={selected}
	>
		{#each LETTER_SYSTEMS as system}
			<option value={system.id}>{system.label}</option>
		{/each}
	</select>
</div>

<style>
	.source-control {
		display: flex;
		align-items: center;
		gap: 8px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
	}

	.source-label {
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.07em;
		text-transform: uppercase;
		color: #5d4a3f;
		white-space: nowrap;
	}

	.source-select {
		font: inherit;
		font-size: 0.875rem;
		padding: 6px 8px;
		border-radius: 6px;
		border: 1px solid #c9b89c;
		background: #fffdf8;
		color: #221420;
		max-width: 240px;
	}

	.source-select:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 1px;
		border-color: #7a5c28;
	}

	@media (max-width: 600px) {
		.source-label {
			display: none;
		}

		.source-select {
			max-width: 180px;
		}
	}
</style>
