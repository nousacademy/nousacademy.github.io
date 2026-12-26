<script lang="ts">
	import { onMount } from 'svelte';
	import { Select } from 'bits-ui';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import { escort } from '$lib/analytics';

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
		PROTO_CANAANITE_LETTER_MEANINGS,
		numeralForNumber,
		type GreekLetterMeaning,
		type LetterSystemId,
		type ProtoCanaaniteLetterMeaning
	} from '$lib/magic/letters';
	import LetterSelect from '$lib/components/header/LetterSelect.svelte';
	import {
		MAGIC_SQUARE_SIZES,
		getSelectedOrder,
		getSelectedLetterSystem,
		setOrderInUrl,
		type MagicSquareSize
	} from '$lib/components/header/header.logic';
	import InfoModal from '$lib/components/InfoModal.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';
	import './magic-squares.css';

	const description =
		'Generate normal magic squares from 3×3 to 10×10 with planetary correspondences, Arabic, Greek Ionian and Proto-Canaanite numerals, Cratylus letter meanings, magic-constant readings, and insights from Plato and Aristotle.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: 'Magic Squares — Nous Academy',
		url: `${SITE_URL}/magic/squares`,
		description,
		applicationCategory: 'EducationalApplication',
		operatingSystem: 'Any',
		offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL }
	};

	const sizes = MAGIC_SQUARE_SIZES;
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

	// searchParams is unavailable during prerendering; read them on the client.
	$: if (browser) {
		system = getSelectedLetterSystem($page.url);
		sizeValue = String(getSelectedOrder($page.url));
	}

	onMount(() => {
		if (browser) {
			escort('magic_square_view', {
				path: '/magic/squares',
				square_size: Number(sizeValue)
			});
		}
	});

	function onGridChange(value: string) {
		const next = Number(value) as MagicSquareSize;
		if (!MAGIC_SQUARE_SIZES.includes(next)) return;
		sizeValue = String(next);
		escort('magic_square_order', { path: '/magic/squares', square_size: next });
		setOrderInUrl($page, next);
	}

	// Changing the numeral system closes any open letter modal.
	$: if (system !== modalSystem) {
		modalSystem = system;
		selectedInfo = null;
	}

	function openGreek(glyph: string, meaning: GreekLetterMeaning) {
		selectedInfo = {
			title: `${glyph} · ${meaning.name}`,
			description: `Greek numeral for ${meaning.value}.`,
			tags: [
				`letter:${glyph}`,
				`value:${meaning.value}`,
				...(meaning.element ? [`element:${meaning.element}`] : [])
			],
			sections: [
				...(meaning.glyphNote
					? [{ label: 'Glyph / articulatory note', text: meaning.glyphNote }]
					: []),
				{ label: 'Sound / quality — Cratylus 426c–427d', text: meaning.mimema },
				{ label: 'Form / ontological pole', text: meaning.formRelation }
			]
		};
	}

	function openGridAnalysis(entry: OrderReading) {
		selectedInfo = {
			title: entry.title,
			description: entry.description,
			tags: entry.tags,
			sections: [
				...entry.readings
					.filter((reading) => reading.role !== 'magic line constant')
					.map((reading) => ({
						label: `${reading.symbol} — ${reading.value}, ${reading.role}`,
						items: [
							{ label: 'Articulatory trajectory', text: reading.trajectory },
							{ label: 'Structural role', text: reading.structural },
							{ label: 'Form / ontological pole', text: reading.pole },
							{ label: 'Planetary correspondence', text: reading.correspondence },
							{ label: 'Greek god & form validation', text: reading.validation }
						]
					})),
				{
					label: "Insights from Plato and Aristotle's Mathematical Riddles",
					text: entry.insight
				}
			]
		};
	}

	type OrderReading = {
		title: string;
		description: string;
		tags: string[];
		readings: GridReading[];
		insight: string;
	};

	const ORDER_READINGS: Record<number, OrderReading> = {
		3: {
			title: 'Γ×Γ',
			description: 'Reading of the 3×3 square through its numerals Γ, Ε, Θ and ΜΕ.',
			tags: ['square:3×3', 'planet:Saturn'],
			readings: GAMMA_GRID_READINGS,
			insight:
				"Plato's Timaeus (31b–32c) & Republic (546b–c): First odd square plane joined by a single central mean (Ε = 5), embedding the 3-4-5 triple (3 side, 4 even corners, 5 center). Plato's Meno (82b–85b): Diagonals cross the center and bind opposing corners. Aristotle's Metaphysics (1091a–1092b): Separates oddness (peritton, 5 center/cross cells) from divisible evenness (artion, 4 corners)."
		},
		4: {
			title: 'Δ×Δ',
			description: 'Reading of the 4×4 square through its numerals Δ, ΙϚ and ΡΛϚ.',
			tags: ['square:4×4', 'planet:Jupiter'],
			readings: DELTA_GRID_READINGS,
			insight:
				"Plato's Timaeus (31b–32c & 53c–55c): Planar fourfold construction without a single center point. Plato's Republic (546b–c) & Meno (82b–85b): First even square (2² = 4) and two successive Meno diagonal doublings (4 → 8 → 16). Aristotle's Metaphysics (986a, 1081a): Even numbers (artion) bisect without a middle remainder (8 odd + 8 even cells) and link 4 to reciprocal balance (antipeponthos)."
		},
		5: {
			title: 'Ε×Ε',
			description: 'Reading of the 5×5 square through its numerals Ε, ΙΓ, ΚΕ and ΤΚΕ.',
			tags: ['square:5×5', 'planet:Mars'],
			readings: EPSILON_GRID_READINGS,
			insight:
				"Plato's Republic (546b–c): Hypotenuse of the 3-4-5 triangle (5, Ε) and rational vs. irrational diameters. Plato's Timaeus (55c): Fivefold/dodecahedral cosmic framing beyond fourfold squares. Aristotle's Metaphysics (1084a–1091a): Odd numbers keep an indivisible middle (ΙΓ = 13) with a +1 odd cell majority (13 odd vs. 12 even)."
		},
		6: {
			title: 'Ϝ×Ϝ',
			description: 'Reading of the 6×6 square through its numerals Ϝ, ΛϜ and ΧΞϜ.',
			tags: ['square:6×6', 'planet:Sun'],
			readings: DIGAMMA_GRID_READINGS,
			insight:
				"Plato's Republic (546b–c): Area of the 3-4-5 triangle (½ × 3 × 4 = 6, Ϝ), the first perfect number (1+2+3=6), and Plutarch's Great Tetractys (6² = 36). Plato's Timaeus (35b–36b): 6 clears fractions in World-Soul harmonic ratios (6, 8, 9, 12). Aristotle's Metaphysics (1081a): Singly-even (2 × 3) parity."
		},
		7: {
			title: 'Ζ×Ζ',
			description: 'Reading of the 7×7 square through its numerals Ζ, ΚΕ, ΜΘ and ͵ΑΣΚΕ.',
			tags: ['square:7×7', 'planet:Venus'],
			readings: ZETA_GRID_READINGS,
			insight:
				"Plato's Republic (546b–c): Rational diameter of 5 (√(2 × 5² − 1) = √49 = 7, Ζ), giving 7 × 7 = 49 (ΜΘ). Plato's Timaeus (35b–36d): Seven-term World-Soul progression and seven planetary circles. Aristotle's Metaphysics (1078b, 1084a): Prime within the decade (7, ungenerated/non-generating inside 1–10) and +1 odd majority (25 odd vs. 24 even)."
		},
		8: {
			title: 'Η×Η',
			description: 'Reading of the 8×8 square through its numerals Η, ΞΔ and ͵ΒΠ.',
			tags: ['square:8×8', 'planet:Mercury'],
			readings: ETA_GRID_READINGS,
			insight:
				"Plato's Timaeus (31b–32c & 55a–c): First cube (2³ = 8, Η) requiring two geometric means (1 : 2 : 4 : 8). Plato's Meno (82b–85b): Area of the square built on the diagonal of a 2×2 square (8). Aristotle's Metaphysics (1081a–1092b): Pure even-times-even (2ᵏ) hierarchy (8 = 2³, 64 = 2⁶) with equal 32 odd and 32 even cells."
		},
		9: {
			title: 'Θ×Θ',
			description: 'Reading of the 9×9 square through its numerals Θ, ΜΑ, ΠΑ and ͵ΓΤΚΑ.',
			tags: ['square:9×9', 'planet:Moon'],
			readings: THETA_GRID_READINGS,
			insight:
				"Plato's Timaeus (35b–36b) & Republic (546b–c, 587b–588a): First odd square (3² = 9, Θ), fourth-power triad (81 = 3⁴), and calendrical/cyclical interval (9 and 9³ = 729). Aristotle's Metaphysics (1084a–1092b): First composite odd number (3 × 3 = 9), yielding a +1 odd majority (41 odd vs. 40 even) centered on 41 (ΜΑ)."
		},
		10: {
			title: 'Ι×Ι',
			description: 'Reading of the 10×10 square through its numerals Ι, Ρ and ͵ΕΝ.',
			tags: ['square:10×10', 'planet:Earth'],
			readings: IOTA_GRID_READINGS,
			insight:
				"Plato's Republic (546b–c & 615a–b): Hundredfold cycle (10 × 10 = 100, Ρ) and decadic closure. Plato's Timaeus (49a–52b): Decade (10, Ι, tetractys sum 1+2+3+4) squared into a hundredfold receptacle field (chōra). Aristotle's Metaphysics (986a, 1084a): Decade as complete counting cycle; singly-even (2 × 5) parity (50 odd, 50 even)."
		}
	};

	function openOrderReading(n: number) {
		const entry = ORDER_READINGS[n];
		if (!entry) return;
		openGridAnalysis(entry);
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

	function openProtoCanaanite(glyph: string, meaning: ProtoCanaaniteLetterMeaning) {
		selectedInfo = {
			title: `${glyph} · ${meaning.name}`,
			description: `Proto-Canaanite numeral for ${meaning.value}.`,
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

<Seo
	title="Magic Squares — Planetary, Greek & Proto-Canaanite Readings | Nous Academy"
	{description}
	path="/magic/squares"
	image="/img/main/school-of-athens-hall.jpg"
	{jsonLd}
/>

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

		<div class="ms-controls">
			<div class="ms-control">
				<span class="ms-label" id="ms-size-label">Order</span>
				<Select.Root type="single" value={sizeValue} onValueChange={onGridChange} {items}>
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
			<LetterSelect />
		</div>
	</div>

	<section class="ms-intro" aria-label="What this tool shows">
		<p>
			<strong>What is a magic square?</strong> A magic square arranges the numbers 1 through n² in an
			n×n square so that every row, column, and main diagonal adds up to the same total — the magic constant.
			This tool builds normal magic squares from order 3 to order 10; choose an order and numeral system
			above, then in Greek or Proto-Canaanite click any letter, the order label, or the magic constant
			to open its meaning and reading.
		</p>
	</section>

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
					{:else}
						<span class="ms-glyph">
							{#each Array.from(glyph) as char}
								{@const greek = system === 'greek' ? GREEK_LETTER_MEANINGS[char] : undefined}
								{@const protoCanaanite =
									system === 'proto-sianitic' ? PROTO_CANAANITE_LETTER_MEANINGS[char] : undefined}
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
								{:else if protoCanaanite}
									<button
										type="button"
										class="ms-letter"
										aria-label={`${char} (${protoCanaanite.name}) — open meaning`}
										title={`${char} · ${protoCanaanite.name}`}
										on:click={() => openProtoCanaanite(char, protoCanaanite)}
									>
										{char}
									</button>
								{:else}
									{char}
								{/if}
							{/each}
						</span>
					{/if}
				</div>
			{/each}
		{/each}
	</div>

	<section class="ms-about" aria-labelledby="ms-about-title">
		<h2 id="ms-about-title">How these squares are built</h2>
		<p>
			The generator follows classical construction methods by parity: odd orders use the Delphic
			method, doubly-even orders use the complement method, and the singly-even 6×6 and 10×10 orders
			use Strachey&apos;s method. Each order is tinted by its planetary correspondence — Saturn,
			Jupiter, Mars, Sun, Venus, Mercury, Moon, and Earth — echoing the Hellenistic association of
			number, planet, and temperament.
		</p>
		<p>
			Values can be read in Arabic numerals, Greek Ionian (Milesian) numerals, or Proto-Canaanite
			letters. The Greek and Proto-Canaanite notes draw on Cratylus-style letter meanings, while the
			order and magic-constant readings connect the arithmetic to Platonic and Aristotelian
			discussions of proportion, number, and the good.
		</p>
	</section>
</section>

{#if selectedInfo}
	<InfoModal entity={selectedInfo} onClose={() => (selectedInfo = null)} />
{/if}
