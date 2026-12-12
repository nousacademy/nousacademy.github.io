<script lang="ts">
	import { Select } from 'bits-ui';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';

	import { magicConstant, magicSquare } from '$lib/magic/squares';
	import {
		DEFAULT_LETTER_SYSTEM,
		numeralForNumber,
		type LetterSystemId
	} from '$lib/magic/letters';
	import { getSelectedLetterSystem } from '$lib/components/header/header.logic';
	import './magic-squares.css';

	const sizes = [3, 4, 5, 6, 7, 8, 9];
	const items = sizes.map((n) => ({ value: String(n), label: `${n}×${n}` }));

	let sizeValue = '3';
	let system: LetterSystemId = DEFAULT_LETTER_SYSTEM;

	// searchParams is unavailable during prerendering; read it on the client.
	$: if (browser) system = getSelectedLetterSystem($page.url);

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
			<Select.Root
				type="single"
				value={sizeValue}
				onValueChange={(v) => (sizeValue = v)}
				items={items}
			>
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
					{:else}
						<span class="ms-glyph">{glyph}</span>
					{/if}
				</div>
			{/each}
		{/each}
	</div>
</section>
