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
