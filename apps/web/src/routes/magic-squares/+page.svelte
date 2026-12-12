<script lang="ts">
	import { Select } from 'bits-ui';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';

	import { magicConstant, magicSquare } from '$lib/magic/squares';
	import {
		DEFAULT_LETTER_SYSTEM,
		GREEK_LETTER_MEANINGS,
		numeralForNumber,
		type GreekLetterMeaning,
		type LetterSystemId
	} from '$lib/magic/letters';
	import { getSelectedLetterSystem } from '$lib/components/header/header.logic';
	import InfoModal from '$lib/components/InfoModal.svelte';
	import './magic-squares.css';

	const sizes = [3, 4, 5, 6, 7, 8, 9];
	const items = sizes.map((n) => ({ value: String(n), label: `${n}×${n}` }));

	let sizeValue = '3';
	let system: LetterSystemId = DEFAULT_LETTER_SYSTEM;
	let selectedLetter: { glyph: string; meaning: GreekLetterMeaning } | null = null;

	// searchParams is unavailable during prerendering; read it on the client.
	$: if (browser) system = getSelectedLetterSystem($page.url);
	$: if (system !== 'greek') selectedLetter = null;

	$: size = Number(sizeValue);
	$: square = magicSquare(size);
	$: constant = magicConstant(size);
	$: sizeGlyph = numeralForNumber(size, system) ?? String(size);
	$: constantGlyph = numeralForNumber(constant, system) ?? String(constant);
</script>

<svelte:head>
	<title>Magic Squares</title>
</svelte:head>

<section class="ms-page">
	<div class="ms-head">
		<div>
			<h1 class="ms-title">Magic Squares</h1>
			<p class="ms-sub">{sizeGlyph}×{sizeGlyph} · magic constant {constantGlyph}</p>
		</div>

		<div class="ms-control">
			<span class="ms-label" id="ms-size-label">Grid</span>
			<Select.Root type="single" value={sizeValue} onValueChange={(v) => (sizeValue = v)} {items}>
				<Select.Trigger class="ms-trigger" aria-labelledby="ms-size-label">
					{size}×{size} <span class="ms-caret" aria-hidden="true">▾</span>
				</Select.Trigger>
				<Select.Portal>
					<Select.Content class="ms-content">
						<Select.Viewport class="ms-viewport">
							{#each sizes as n}
								<Select.Item value={String(n)} label={`${n}×${n}`} class="ms-item">
									{n}×{n}
								</Select.Item>
							{/each}
						</Select.Viewport>
					</Select.Content>
				</Select.Portal>
			</Select.Root>
		</div>
	</div>

	<div class="ms-grid" style={`--n:${size}`}>
		{#each square as row}
			{#each row as value}
				{@const glyph = numeralForNumber(value, system)}
				<div class="ms-cell" title={`${value}`}>
					{#if system === 'arabic' || !glyph}
						<span class="ms-glyph ms-glyph--number">{value}</span>
					{:else if system === 'greek'}
						<span class="ms-glyph">
							{#each Array.from(glyph) as char}
								{@const meaning = GREEK_LETTER_MEANINGS[char]}
								{#if meaning}
									<button
										type="button"
										class="ms-letter"
										aria-label={`${char} (${meaning.name}) — open meaning`}
										title={`${char} · ${meaning.name}`}
										on:click={() => (selectedLetter = { glyph: char, meaning })}
									>
										{char}
									</button>
								{:else}
									{char}
								{/if}
							{/each}
						</span>
					{:else}
						<span class="ms-glyph">{glyph}</span>
					{/if}
				</div>
			{/each}
		{/each}
	</div>
</section>

{#if selectedLetter}
	<InfoModal
		entity={{
			title: `${selectedLetter.glyph} · ${selectedLetter.meaning.name}`,
			description: `Greek numeral for ${selectedLetter.meaning.value}.`,
			tags: [`letter:${selectedLetter.glyph}`, `value:${selectedLetter.meaning.value}`],
			sections: [
				{
					label: 'Sound / quality — Cratylus 426c–427d',
					text: selectedLetter.meaning.mimema
				},
				{
					label: 'Form / ontological pole',
					text: selectedLetter.meaning.formRelation
				}
			]
		}}
		onClose={() => (selectedLetter = null)}
	/>
{/if}
