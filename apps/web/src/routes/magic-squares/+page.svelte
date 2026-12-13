<script lang="ts">
	import { Select } from 'bits-ui';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';

	import { magicConstant, magicSquare } from '$lib/magic/squares';
	import {
		DELTA_GRID_READINGS,
		DIGAMMA_GRID_READINGS,
		EPSILON_GRID_READINGS,
		ETA_GRID_READINGS,
		GAMMA_GRID_READINGS,
		IOTA_GRID_READINGS,
		MAGIC_CONSTANT_READINGS,
		THETA_GRID_READINGS,
		ZETA_GRID_READINGS,
		type GridReading
	} from '$lib/magic/sequences';
	import {
		DEFAULT_LETTER_SYSTEM,
		GREEK_LETTER_MEANINGS,
		PHOENICIAN_LETTER_MEANINGS,
		numeralForNumber,
		type GreekLetterMeaning,
		type LetterSystemId,
		type PhoenicianLetterMeaning
	} from '$lib/magic/letters';
	import { getSelectedLetterSystem } from '$lib/components/header/header.logic';
	import InfoModal from '$lib/components/InfoModal.svelte';
	import './magic-squares.css';

	const sizes = [3, 4, 5, 6, 7, 8, 9, 10];
	const items = sizes.map((n) => ({ value: String(n), label: `${n}×${n}` }));

	type LetterModalInfo = {
		title: string;
		description: string;
		tags: string[];
		sections: {
			label: string;
			text?: string;
			items?: { label: string; text: string }[];
		}[];
	};

	let sizeValue = '3';
	let system: LetterSystemId = DEFAULT_LETTER_SYSTEM;
	let selectedInfo: LetterModalInfo | null = null;
	let modalSystem: LetterSystemId = DEFAULT_LETTER_SYSTEM;

	// searchParams is unavailable during prerendering; read it on the client.
	$: if (browser) system = getSelectedLetterSystem($page.url);

	// Changing the numeral system closes any open letter modal.
	$: if (system !== modalSystem) {
		modalSystem = system;
		selectedInfo = null;
	}

	function openGreek(glyph: string, meaning: GreekLetterMeaning) {
		selectedInfo = {
			title: `${glyph} · ${meaning.name}`,
			description: `Greek numeral for ${meaning.value}.`,
			tags: [`letter:${glyph}`, `value:${meaning.value}`],
			sections: [
				...(meaning.glyphNote
					? [{ label: 'Glyph / articulatory note', text: meaning.glyphNote }]
					: []),
				{ label: 'Sound / quality — Cratylus 426c–427d', text: meaning.mimema },
				{ label: 'Form / ontological pole', text: meaning.formRelation }
			]
		};
	}

	function openGridAnalysis(
		title: string,
		description: string,
		tags: string[],
		readings: GridReading[]
	) {
		selectedInfo = {
			title,
			description,
			tags,
			sections: readings.map((entry) => ({
				label: `${entry.symbol} — ${entry.value}, ${entry.role}`,
				items: [
					{ label: 'Articulatory trajectory', text: entry.trajectory },
					{ label: 'Structural role', text: entry.structural },
					{ label: 'Form / ontological pole', text: entry.pole },
					{ label: 'Planetary correspondence', text: entry.correspondence },
					{ label: 'Greek god & form validation', text: entry.validation }
				]
			}))
		};
	}

	type OrderReading = {
		title: string;
		description: string;
		tags: string[];
		readings: GridReading[];
	};

	const ORDER_READINGS: Record<number, OrderReading> = {
		3: {
			title: 'Γ×Γ',
			description: 'Reading of the 3×3 square through its numerals Γ, Ε, Θ, ΙΕ and ΜΕ.',
			tags: ['square:3×3', 'planet:Saturn'],
			readings: GAMMA_GRID_READINGS
		},
		4: {
			title: 'Δ×Δ',
			description: 'Reading of the 4×4 square through its numerals Δ, ΙϚ, ΛΔ and ΡΛϚ.',
			tags: ['square:4×4', 'planet:Jupiter'],
			readings: DELTA_GRID_READINGS
		},
		5: {
			title: 'Ε×Ε',
			description: 'Reading of the 5×5 square through its numerals Ε, ΙΓ, ΚΕ, ΞΕ and ΤΚΕ.',
			tags: ['square:5×5', 'planet:Mars'],
			readings: EPSILON_GRID_READINGS
		},
		6: {
			title: 'Ϝ×Ϝ',
			description: 'Reading of the 6×6 square through its numerals Ϝ, ΛϜ, ΡΙΑ and ΧΞϜ.',
			tags: ['square:6×6', 'planet:Sun'],
			readings: DIGAMMA_GRID_READINGS
		},
		7: {
			title: 'Ζ×Ζ',
			description: 'Reading of the 7×7 square through its numerals Ζ, ΚΕ, ΜΘ, ΡΟΕ and ͵ΑΣΚΕ.',
			tags: ['square:7×7', 'planet:Venus'],
			readings: ZETA_GRID_READINGS
		},
		8: {
			title: 'Η×Η',
			description: 'Reading of the 8×8 square through its numerals Η, ΞΔ, ΣΞ and ͵ΒΠ.',
			tags: ['square:8×8', 'planet:Mercury'],
			readings: ETA_GRID_READINGS
		},
		9: {
			title: 'Θ×Θ',
			description: 'Reading of the 9×9 square through its numerals Θ, ΜΑ, ΠΑ, ΤΞΘ and ͵ΓΤΚΑ.',
			tags: ['square:9×9', 'planet:Moon'],
			readings: THETA_GRID_READINGS
		},
		10: {
			title: 'Ι×Ι',
			description: 'Reading of the 10×10 square through its numerals Ι, Ρ, ΦΕ and ͵ΕΝ.',
			tags: ['square:10×10', 'planet:Earth'],
			readings: IOTA_GRID_READINGS
		}
	};

	function openOrderReading(n: number) {
		const entry = ORDER_READINGS[n];
		if (!entry) return;
		openGridAnalysis(entry.title, entry.description, entry.tags, entry.readings);
	}

	function openConstant(value: number) {
		const reading = MAGIC_CONSTANT_READINGS[value];
		if (!reading) return;
		selectedInfo = {
			title: `${reading.sequence} · magic constant ${value}`,
			description: `Greek Ionian numeral sequence for the ${size}×${size} square's magic constant.`,
			tags: [`constant:${value}`, `sequence:${reading.sequence}`],
			sections: [
				{
					label: 'Articulatory trajectory — Cratylus 426c–427d',
					text: reading.trajectory
				},
				{ label: 'Sequence reading', text: reading.reading },
				{
					label: 'Form / ontological pole — Phaedo 100b–102d',
					text: reading.pole
				},
				{
					label: 'Planetary correspondence — esoteric layer',
					text: reading.correspondence
				}
			]
		};
	}

	function openPhoenician(glyph: string, meaning: PhoenicianLetterMeaning) {
		selectedInfo = {
			title: `${glyph} · ${meaning.name}`,
			description: `Phoenician numeral for ${meaning.value}.`,
			tags: [`letter:${glyph}`, `value:${meaning.value}`, `group:${meaning.group.toLowerCase()}`],
			sections: [
				{ label: 'Acrophonic sign', text: meaning.acrophonic },
				{ label: 'Group', text: meaning.group },
				{ label: 'Elemental / phonetic correlate', text: meaning.element },
				{ label: 'Mimema — sound/quality', text: meaning.mimema },
				{ label: 'Form correlate', text: meaning.formRelation }
			]
		};
	}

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
			<p class="ms-sub">
				{#if system === 'greek' && ORDER_READINGS[size]}
					<button
						type="button"
						class="ms-inline-link"
						aria-label={`Show the ${sizeGlyph}×${sizeGlyph} analysis`}
						on:click={() => openOrderReading(size)}
					>
						{sizeGlyph}×{sizeGlyph}
					</button>
				{:else}
					{sizeGlyph}×{sizeGlyph}
				{/if}
				· magic constant{' '}
				{#if system === 'greek' && MAGIC_CONSTANT_READINGS[constant]}
					<button
						type="button"
						class="ms-inline-link"
						aria-label={`Show the analysis of magic constant ${constant}`}
						on:click={() => openConstant(constant)}
					>
						{constantGlyph}
					</button>
				{:else}
					{constantGlyph}
				{/if}
			</p>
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

	<div class={`ms-grid ms-grid--${size}`} style={`--n:${size}`}>
		{#each square as row}
			{#each row as value}
				{@const glyph = numeralForNumber(value, system)}
				<div
					class="ms-cell"
					class:ms-cell--mars={size === 3 && value % 2 === 1}
					class:ms-cell--jupiter={size === 3 && value % 2 === 0}
					title={`${value}`}
				>
					{#if system === 'arabic' || !glyph}
						<span class="ms-glyph ms-glyph--number">{value}</span>
					{:else if system === 'greek' || system === 'phoenician'}
						<span class="ms-glyph">
							{#each Array.from(glyph) as char}
								{@const greek = system === 'greek' ? GREEK_LETTER_MEANINGS[char] : undefined}
								{@const phoenician =
									system === 'phoenician' ? PHOENICIAN_LETTER_MEANINGS[char] : undefined}
								{#if greek}
									<button
										type="button"
										class="ms-letter"
										aria-label={`${char} (${greek.name}) — open meaning`}
										title={`${char} · ${greek.name}`}
										on:click={() => openGreek(char, greek)}
									>
										{char}
									</button>
								{:else if phoenician}
									<button
										type="button"
										class="ms-letter"
										aria-label={`${char} (${phoenician.name}) — open meaning`}
										title={`${char} · ${phoenician.name}`}
										on:click={() => openPhoenician(char, phoenician)}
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

{#if selectedInfo}
	<InfoModal entity={selectedInfo} onClose={() => (selectedInfo = null)} />
{/if}
