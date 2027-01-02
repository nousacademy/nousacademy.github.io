<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import Seo from '$lib/components/Seo.svelte';
	import ThemaWheel from '$lib/components/ThemaWheel.svelte';
	import ThemaSigil from '$lib/components/ThemaSigil.svelte';
	import ThemaReading from '$lib/components/ThemaReading.svelte';
	import { escort } from '$lib/analytics';
	import { SITE_URL } from '$lib/seo';
	import type { PlanetKey } from '$lib/magic/ephemeris';
	import { getCachedPhotonPlaces, searchPhotonPlaces, type PhotonPlace } from '$lib/magic/photon';
	import {
		SIGNS,
		PLANET_BY_KEY,
		computeAspects,
		computeCastChart,
		letterRecordsForSign,
		formatDegree,
		localWallToUtcMs,
		themaMundiChart,
		type Aspect,
		type CastChart,
		type Placement
	} from '$lib/magic/thema';

	const description =
		'Thema: The Birth Figure — a birth chart and genethliology calculator on the Greek letter wheel, with Cratylus letter glosses, Qumran light ratios, readings, and sigil export.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: 'Thema: The Birth Figure — Nous Academy',
		description,
		url: `${SITE_URL}/magic/thema`,
		applicationCategory: 'EducationalApplication',
		operatingSystem: 'Any',
		offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL }
	};

	let mode: 'preset' | 'birth' = 'preset';
	let chart: CastChart = themaMundiChart();
	let chartCaption = 'Thema Mundi — the world chart';
	let chartNote = '';

	let selectedSign: number | null = null;
	let activeRow: string | null = null;

	let showBody = true;
	let showEnnead = true;
	let showAspects = true;
	let viewMode: 'wheel' | 'sigil' = 'wheel';
	let sigilIncludeCaption = false;
	type BirthTrackingInfo = {
		birth_date: string;
		birth_time: string;
		birth_place: string;
		birth_lat: number;
		birth_lon: number;
		birth_tz: string;
	};
	let committedBirthInfo: BirthTrackingInfo | null = null;

	let birthDate = '';
	let birthTime = '';
	let placeQuery = '';
	let selectedPlace: PhotonPlace | null = null;
	let placeSuggestions: PhotonPlace[] = [];
	let showPlaceList = false;
	let highlightedPlace = -1;
	let placeLoading = false;
	let placeSearchError = '';
	let placeSearchTimer: ReturnType<typeof setTimeout> | null = null;
	let placeAbort: AbortController | null = null;
	let manualCoordsOpen = false;
	let coordsSource: 'place' | 'manual' | null = null;
	let latInput = '';
	let lonInput = '';
	let tzOffsetInput = '0';
	let formError = '';

	let exportError = '';
	let copied = false;
	let copiedTimer: ReturnType<typeof setTimeout> | null = null;

	$: allRows = [...chart.planets, ...chart.angles];
	$: selectedInfo = selectedSign !== null ? SIGNS[selectedSign] : null;
	$: selectedLetterRecords = selectedInfo ? letterRecordsForSign(selectedInfo) : [];
	$: planetsInSelected =
		selectedSign !== null ? chart.planets.filter((p) => p.signIndex === selectedSign) : [];
	$: anglesInSelected =
		selectedSign !== null ? chart.angles.filter((a) => a.signIndex === selectedSign) : [];
	$: aspects = computeAspects(chart.planets);
	$: sunPlacement = chart.planets.find((p) => p.key === 'sun');
	$: trackingSummary = buildSummaryText(chart, aspects, mode, chartCaption, true);
	$: sigilCaption =
		mode === 'preset'
			? 'Thema Mundi'
			: `${SIGNS[chart.ascSignIndex].name} rising · Sun in ${SIGNS[sunPlacement?.signIndex ?? chart.ascSignIndex].name}`;

	onMount(() => {
		if (browser) {
			const off = -new Date().getTimezoneOffset() / 60;
			if (Number.isFinite(off)) tzOffsetInput = String(off);
		}
		// The Thema Mundi demo reading is visible on first load.
		escort('reading_short_viewed', { path: '/magic/thema' });
		return () => {
			if (copiedTimer) clearTimeout(copiedTimer);
			if (placeSearchTimer) clearTimeout(placeSearchTimer);
			placeAbort?.abort();
		};
	});

	function onWedgeSelect(event: CustomEvent<{ index: number }>) {
		selectedSign = event.detail.index;
		activeRow = null;
	}

	function onRowClick(row: Placement) {
		selectedSign = row.signIndex;
		activeRow = row.key;
	}

	function onRowKeydown(event: KeyboardEvent, row: Placement) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			onRowClick(row);
		}
	}

	function rowGlyphKey(key: string): PlanetKey | null {
		return key in PLANET_BY_KEY ? (key as PlanetKey) : null;
	}

	function loadThemaMundi() {
		chart = themaMundiChart();
		mode = 'preset';
		chartCaption = 'Thema Mundi — the world chart';
		chartNote = '';
		selectedSign = null;
		activeRow = null;
		formError = '';
		committedBirthInfo = null;
		escort('reading_short_viewed', { path: '/magic/thema' });
	}

	function clearPlaceSearch() {
		if (placeSearchTimer) {
			clearTimeout(placeSearchTimer);
			placeSearchTimer = null;
		}
		if (placeAbort) {
			placeAbort.abort();
			placeAbort = null;
		}
	}

	function onPlaceInput(event: Event) {
		const value = (event.currentTarget as HTMLInputElement).value;
		placeQuery = value;
		selectedPlace = null;
		if (coordsSource === 'place') {
			latInput = '';
			lonInput = '';
			coordsSource = null;
		}
		placeSearchError = '';
		highlightedPlace = -1;
		clearPlaceSearch();
		const query = value.trim();
		if (query.length < 3) {
			placeSuggestions = [];
			showPlaceList = false;
			placeLoading = false;
			return;
		}
		placeSuggestions = [];
		showPlaceList = true;
		placeLoading = true;
		placeSearchTimer = setTimeout(() => {
			placeSearchTimer = null;
			void runPlaceSearch(query);
		}, 300);
	}

	async function runPlaceSearch(query: string) {
		const cached = getCachedPhotonPlaces(query);
		if (cached) {
			placeSuggestions = cached;
			highlightedPlace = cached.length ? 0 : -1;
			showPlaceList = true;
			placeLoading = false;
			placeSearchError = '';
			return;
		}
		const controller = new AbortController();
		placeAbort = controller;
		placeLoading = true;
		try {
			const results = await searchPhotonPlaces(query, controller.signal);
			if (placeAbort !== controller) return;
			placeSuggestions = results;
			highlightedPlace = results.length ? 0 : -1;
			showPlaceList = true;
			placeSearchError = '';
		} catch {
			if (controller.signal.aborted) return;
			placeSuggestions = [];
			showPlaceList = false;
			highlightedPlace = -1;
			placeSearchError = 'Place search unavailable, enter coordinates manually';
			manualCoordsOpen = true;
		} finally {
			if (placeAbort === controller) {
				placeLoading = false;
				placeAbort = null;
			}
		}
	}

	function onPlaceKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			if (showPlaceList) {
				event.preventDefault();
				showPlaceList = false;
				highlightedPlace = -1;
			}
			return;
		}
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			if (placeSuggestions.length === 0) return;
			event.preventDefault();
			if (!showPlaceList) showPlaceList = true;
			if (event.key === 'ArrowDown') {
				highlightedPlace = (highlightedPlace + 1) % placeSuggestions.length;
			} else {
				highlightedPlace =
					(highlightedPlace - 1 + placeSuggestions.length) % placeSuggestions.length;
			}
			return;
		}
		if (
			event.key === 'Enter' &&
			showPlaceList &&
			highlightedPlace >= 0 &&
			placeSuggestions[highlightedPlace]
		) {
			event.preventDefault();
			selectPlace(placeSuggestions[highlightedPlace]);
		}
	}

	function selectPlace(place: PhotonPlace) {
		clearPlaceSearch();
		selectedPlace = place;
		placeQuery = place.label;
		latInput = String(place.lat);
		lonInput = String(place.lon);
		coordsSource = 'place';
		showPlaceList = false;
		highlightedPlace = -1;
		placeLoading = false;
		placeSearchError = '';
	}

	function onManualCoordInput() {
		selectedPlace = null;
		coordsSource = 'manual';
		placeSearchError = '';
		placeQuery = '';
		placeSuggestions = [];
		showPlaceList = false;
	}

	function handleCalculate() {
		formError = '';
		chartNote = '';
		if (!birthDate || !birthTime) {
			formError = 'Enter both a birth date and a birth time.';
			return;
		}
		if (latInput.trim() === '' || lonInput.trim() === '') {
			formError =
				'Choose a birthplace from the search results, or open “Enter coordinates manually” and enter latitude and longitude.';
			return;
		}
		const lat = Number(latInput);
		const lon = Number(lonInput);
		if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
			formError = 'Latitude and longitude must be numbers.';
			return;
		}
		if (Math.abs(lat) > 90 || Math.abs(lon) > 180) {
			formError = 'Latitude must be between −90 and 90; longitude between −180 and 180.';
			return;
		}

		const offset = Number(tzOffsetInput);
		if (!Number.isFinite(offset) || Math.abs(offset) > 14) {
			formError = 'Enter a UTC offset between −14 and +14 hours.';
			return;
		}
		const utcMs = localWallToUtcMs(birthDate, birthTime, offset);
		if (utcMs === null) {
			formError = 'Could not read that birth date and time.';
			return;
		}

		chart = computeCastChart(utcMs, lat, lon);
		mode = 'birth';
		selectedSign = null;
		activeRow = null;
		const place = selectedPlace?.label || `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`;
		chartCaption = `Birth chart — ${birthDate} at ${birthTime} · ${place}`;
		committedBirthInfo = {
			birth_date: birthDate,
			birth_time: birthTime,
			birth_place: place,
			birth_lat: lat,
			birth_lon: lon,
			birth_tz: formatOffsetLabel(Math.round(offset * 60))
		};
		if (Math.abs(lat) > 66.5) {
			chartNote =
				'Near the polar circle the Ascendant is highly sensitive to latitude; read the rising sign with care.';
		}
		escort('chart_cast', { path: '/magic/thema' });
		escort('reading_short_viewed', { path: '/magic/thema' });
	}

	function glyphFor(key: string): string {
		const k = rowGlyphKey(key);
		return k ? PLANET_BY_KEY[k].glyph : '·';
	}

	function formatOffsetLabel(minutes: number): string {
		const sign = minutes >= 0 ? '+' : '−';
		const abs = Math.abs(minutes);
		const h = Math.floor(abs / 60);
		const m = abs % 60;
		return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
	}

	function buildSummaryText(
		chartValue: CastChart,
		aspectsValue: Aspect[],
		modeValue: 'preset' | 'birth',
		caption: string,
		includeAspects: boolean
	): string {
		const lines: string[] = ['Thema: The Birth Figure'];
		if (modeValue === 'preset') {
			lines.push('Thema Mundi — the world chart (Cancer rising, planets in domicile)');
		} else {
			lines.push(caption);
		}
		lines.push('');
		lines.push(
			`Ascendant: ${SIGNS[chartValue.angles[0].signIndex].name} ${formatDegree(chartValue.angles[0].degree)}`
		);
		lines.push(
			`Midheaven: ${SIGNS[chartValue.angles[1].signIndex].name} ${formatDegree(chartValue.angles[1].degree)}`
		);
		for (const p of chartValue.planets) {
			lines.push(
				`${p.glyph} ${p.name}: ${SIGNS[p.signIndex].name} ${formatDegree(p.degree)} · House ${p.house}${p.retrograde ? ' · ℞ retrograde' : ''} · Ennead square of ${p.enneadOrder}`
			);
		}
		if (includeAspects) {
			if (aspectsValue.length) {
				lines.push('');
				lines.push('Aspects:');
				for (const a of aspectsValue) {
					lines.push(
						`${glyphFor(a.a)} ${a.glyph} ${glyphFor(a.b)} — ${a.type}, orb ${a.orb.toFixed(1)}°`
					);
				}
			} else {
				lines.push('');
				lines.push('Aspects: none within orb.');
			}
		}
		return lines.join('\n');
	}

	function summaryText(): string {
		return buildSummaryText(chart, aspects, mode, chartCaption, showAspects);
	}

	async function copySummary() {
		const text = summaryText();
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(text);
			} else {
				throw new Error('clipboard unavailable');
			}
		} catch {
			const ta = document.createElement('textarea');
			ta.value = text;
			ta.style.position = 'fixed';
			ta.style.opacity = '0';
			document.body.appendChild(ta);
			ta.select();
			try {
				document.execCommand('copy');
			} catch {
				// ignore
			}
			document.body.removeChild(ta);
		}
		copied = true;
		if (copiedTimer) clearTimeout(copiedTimer);
		copiedTimer = setTimeout(() => {
			copied = false;
		}, 1800);
	}

	async function downloadPng() {
		exportError = '';
		const svgEl = document.getElementById('thema-wheel-svg') as SVGSVGElement | null;
		if (!svgEl) {
			exportError = 'The wheel is not ready to export yet.';
			return;
		}
		try {
			const clone = svgEl.cloneNode(true) as SVGSVGElement;
			clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
			clone.setAttribute('width', '640');
			clone.setAttribute('height', '640');
			const xml = new XMLSerializer().serializeToString(clone);
			const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
			const url = URL.createObjectURL(svgBlob);

			const img = new Image();
			img.decoding = 'sync';
			await new Promise<void>((resolve, reject) => {
				img.onload = () => resolve();
				img.onerror = () => reject(new Error('Could not render the wheel image.'));
				img.src = url;
			});
			URL.revokeObjectURL(url);

			const size = 1280;
			const margin = 56;
			const canvas = document.createElement('canvas');
			canvas.width = size;
			canvas.height = size;
			const ctx = canvas.getContext('2d');
			if (!ctx) throw new Error('Canvas is unavailable in this browser.');
			ctx.fillStyle = '#221420';
			ctx.fillRect(0, 0, size, size);
			ctx.drawImage(img, margin, margin, size - margin * 2, size - margin * 2);

			await new Promise<void>((resolve, reject) => {
				canvas.toBlob((blob) => {
					if (!blob) {
						reject(new Error('Could not encode the PNG.'));
						return;
					}
					const pngUrl = URL.createObjectURL(blob);
					const a = document.createElement('a');
					a.href = pngUrl;
					a.download = mode === 'preset' ? 'thema-mundi.png' : 'thema-birth-chart.png';
					document.body.appendChild(a);
					a.click();
					document.body.removeChild(a);
					setTimeout(() => URL.revokeObjectURL(pngUrl), 1200);
					resolve();
				}, 'image/png');
			});
		} catch (err) {
			exportError = err instanceof Error ? err.message : 'Could not export the PNG.';
		}
	}

	function cloneSigilSvg(includeCaption: boolean): SVGSVGElement | null {
		const svgEl = document.getElementById('thema-sigil-svg') as SVGSVGElement | null;
		if (!svgEl) return null;
		const clone = svgEl.cloneNode(true) as SVGSVGElement;
		clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
		clone.setAttribute('width', '640');
		clone.setAttribute('height', '640');
		if (!includeCaption) {
			clone.querySelector('#thema-sigil-caption')?.remove();
		}
		return clone;
	}

	async function downloadSigilPng() {
		exportError = '';
		const clone = cloneSigilSvg(sigilIncludeCaption);
		if (!clone) {
			exportError = 'The sigil is not ready to export yet.';
			return;
		}
		try {
			const xml = new XMLSerializer().serializeToString(clone);
			const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
			const url = URL.createObjectURL(svgBlob);

			const img = new Image();
			img.decoding = 'sync';
			await new Promise<void>((resolve, reject) => {
				img.onload = () => resolve();
				img.onerror = () => reject(new Error('Could not render the sigil image.'));
				img.src = url;
			});
			URL.revokeObjectURL(url);

			const size = 1080;
			const canvas = document.createElement('canvas');
			canvas.width = size;
			canvas.height = size;
			const ctx = canvas.getContext('2d');
			if (!ctx) throw new Error('Canvas is unavailable in this browser.');
			ctx.fillStyle = '#221420';
			ctx.fillRect(0, 0, size, size);
			ctx.drawImage(img, 0, 0, size, size);

			await new Promise<void>((resolve, reject) => {
				canvas.toBlob((blob) => {
					if (!blob) {
						reject(new Error('Could not encode the PNG.'));
						return;
					}
					const pngUrl = URL.createObjectURL(blob);
					const a = document.createElement('a');
					a.href = pngUrl;
					a.download = mode === 'preset' ? 'thema-mundi-sigil.png' : 'birth-sigil.png';
					document.body.appendChild(a);
					a.click();
					document.body.removeChild(a);
					setTimeout(() => URL.revokeObjectURL(pngUrl), 1200);
					escort('sigil_downloaded', { path: '/magic/thema', button: 'sigil-png' });
					resolve();
				}, 'image/png');
			});
		} catch (err) {
			exportError = err instanceof Error ? err.message : 'Could not export the sigil PNG.';
		}
	}

	function downloadSigilSvg() {
		exportError = '';
		const clone = cloneSigilSvg(false);
		if (!clone) {
			exportError = 'The sigil is not ready to export yet.';
			return;
		}
		try {
			const xml = new XMLSerializer().serializeToString(clone);
			const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = mode === 'preset' ? 'thema-mundi-sigil.svg' : 'birth-sigil.svg';
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			setTimeout(() => URL.revokeObjectURL(url), 1200);
			escort('sigil_downloaded', { path: '/magic/thema', button: 'sigil-svg' });
		} catch (err) {
			exportError = err instanceof Error ? err.message : 'Could not export the sigil SVG.';
		}
	}
</script>

<Seo title="Thema: The Birth Figure — Nous Academy" {description} path="/magic/thema" {jsonLd} />

<section class="thema-page" aria-labelledby="thema-title">
	<div class="thema-inner">
		<header class="thema-head">
			<p class="thema-kicker">Magic · ΘΕΜΑ</p>
			<h1 id="thema-title">Thema <span>The Birth Figure</span></h1>
			<p class="thema-lead">
				A horoscope calculator built around the Greek letter wheel. Cast a genethliac chart from a
				date, time and place, or explore the Hellenistic world chart — the Thema Mundi — and read
				the twelve signs from Aries to Pisces.
			</p>
		</header>

		<form
			class="calc-card"
			aria-label="Birth chart calculator"
			on:submit|preventDefault={handleCalculate}
		>
			<div class="calc-grid">
				<label class="field">
					<span class="field-label">Birth date</span>
					<input type="date" bind:value={birthDate} autocomplete="off" />
				</label>
				<label class="field">
					<span class="field-label">Birth time</span>
					<input type="time" bind:value={birthTime} autocomplete="off" />
				</label>

				<div class="field field--wide city-field">
					<label class="field-label" for="thema-city">Birthplace</label>
					<div class="city-search">
						<input
							id="thema-city"
							type="search"
							placeholder="Search for a birthplace (e.g. Athens, Rome, New York)"
							bind:value={placeQuery}
							on:input={onPlaceInput}
							on:keydown={onPlaceKeydown}
							on:focus={() => {
								if (
									!selectedPlace &&
									placeSuggestions.length > 0 &&
									placeQuery.trim().length >= 3
								) {
									showPlaceList = true;
								}
							}}
							on:blur={() => setTimeout(() => (showPlaceList = false), 160)}
							autocomplete="off"
							role="combobox"
							aria-expanded={showPlaceList}
							aria-controls="thema-city-listbox"
							aria-autocomplete="list"
							aria-activedescendant={showPlaceList && highlightedPlace >= 0
								? `thema-city-option-${highlightedPlace}`
								: undefined}
							class:place-input--valid={selectedPlace !== null}
						/>
						{#if showPlaceList && placeQuery.trim().length >= 3}
							<div
								id="thema-city-listbox"
								class="city-list"
								role="listbox"
								aria-label="Birthplace suggestions"
							>
								{#if placeLoading && placeSuggestions.length === 0}
									<p class="city-empty">Searching places…</p>
								{:else if placeSuggestions.length === 0}
									<p class="city-empty">
										No matching places. Try another place name or enter coordinates manually.
									</p>
								{:else}
									{#each placeSuggestions as place, index (place.id)}
										<button
											type="button"
											id={`thema-city-option-${index}`}
											class="city-option"
											class:is-active={index === highlightedPlace}
											role="option"
											aria-selected={index === highlightedPlace}
											on:mouseenter={() => (highlightedPlace = index)}
											on:mousedown|preventDefault={() => selectPlace(place)}
											on:click={() => selectPlace(place)}
										>
											<span>{place.label}</span>
											<small>{place.lat.toFixed(3)}°, {place.lon.toFixed(3)}°</small>
										</button>
									{/each}
								{/if}
							</div>
						{/if}
					</div>
					{#if selectedPlace}
						<span class="place-selected" role="status">✓ Selected: {selectedPlace.label}</span>
					{:else if placeLoading}
						<span class="field-hint" role="status">Searching places…</span>
					{/if}
					{#if placeSearchError}
						<span class="place-error" role="status">{placeSearchError}</span>
					{/if}
					<span class="field-attribution">Place data © OpenStreetMap contributors</span>
					<span class="field-hint">
						Birth data never leaves your browser. Place search uses OpenStreetMap.
					</span>
				</div>

				<details class="manual-coords field--wide" bind:open={manualCoordsOpen}>
					<summary>Enter coordinates manually</summary>
					<div class="manual-grid">
						<label class="field">
							<span class="field-label">Latitude</span>
							<input
								type="text"
								inputmode="decimal"
								placeholder="37.9838"
								bind:value={latInput}
								on:input={onManualCoordInput}
							/>
						</label>
						<label class="field">
							<span class="field-label">Longitude</span>
							<input
								type="text"
								inputmode="decimal"
								placeholder="23.7275"
								bind:value={lonInput}
								on:input={onManualCoordInput}
							/>
						</label>
					</div>
				</details>

				<label class="field">
					<span class="field-label">UTC offset (hours)</span>
					<input type="text" inputmode="decimal" placeholder="0" bind:value={tzOffsetInput} />
				</label>

				<div class="calc-actions">
					<button type="submit" class="btn btn-primary">Cast the chart</button>
					<button type="button" class="btn btn-secondary" on:click={loadThemaMundi}>
						Thema Mundi preset
					</button>
				</div>
			</div>
			{#if formError}
				<p class="form-error" role="alert">{formError}</p>
			{/if}
		</form>

		{#if mode === 'preset'}
			<aside class="preset-note" aria-label="About the Thema Mundi">
				<h2>Thema Mundi — the world chart</h2>
				<p>
					The <em>Thema Mundi</em> (“theme of the world”) is the Hellenistic diagram of creation: Cancer
					rising, with the Moon in Cancer and the Sun in Leo, and each of the seven traditional planets
					standing in its own domicile in zodiacal order — Moon in Cancer, Sun in Leo, Mercury in Virgo,
					Venus in Libra, Mars in Scorpio, Jupiter in Sagittarius, Saturn in Capricorn. It is shown here
					as the demo state until you enter a birth date, time and place.
				</p>
			</aside>
		{/if}

		<div class="layers-bar" role="group" aria-label="Chart layers">
			<span class="layers-label">Layers</span>
			<label class="layer-toggle">
				<input type="checkbox" bind:checked={showBody} />
				Body map
			</label>
			<label class="layer-toggle">
				<input type="checkbox" bind:checked={showEnnead} />
				Ennead squares
			</label>
			<label class="layer-toggle">
				<input type="checkbox" bind:checked={showAspects} />
				Aspects
			</label>
		</div>

		<div class="chart-layout">
			<div class="chart-main">
				<div class="wheel-head">
					<h2>{chartCaption}</h2>
					{#if chartNote}
						<p class="chart-note">{chartNote}</p>
					{/if}
				</div>

				{#if viewMode === 'wheel'}
					<ThemaWheel
						planets={chart.planets}
						ascendant={chart.ascendant}
						{selectedSign}
						{showAspects}
						on:wedge-select={onWedgeSelect}
					/>
				{:else}
					<ThemaSigil
						planets={chart.planets}
						ascendant={chart.ascendant}
						{aspects}
						caption={sigilCaption}
						showCaption={sigilIncludeCaption}
					/>
				{/if}

				<div class="export-row">
					{#if viewMode === 'wheel'}
						<button type="button" class="btn btn-small btn-secondary" on:click={downloadPng}>
							Download wheel as PNG
						</button>
						<button
							type="button"
							class="btn btn-small btn-secondary"
							on:click={() => (viewMode = 'sigil')}
						>
							View sigil
						</button>
					{:else}
						<button
							type="button"
							class="btn btn-small btn-secondary"
							on:click={() => (viewMode = 'wheel')}
						>
							View wheel
						</button>
						<button type="button" class="btn btn-small btn-secondary" on:click={downloadSigilPng}>
							Download sigil PNG
						</button>
						<button type="button" class="btn btn-small btn-secondary" on:click={downloadSigilSvg}>
							Download sigil SVG
						</button>
					{/if}
					<button type="button" class="btn btn-small btn-secondary" on:click={copySummary}>
						{copied ? 'Copied' : 'Copy text summary'}
					</button>
					{#if exportError}
						<span class="export-error" role="alert">{exportError}</span>
					{/if}
				</div>

				{#if viewMode === 'sigil'}
					<div class="sigil-controls">
						<label class="sigil-caption-toggle">
							<input type="checkbox" bind:checked={sigilIncludeCaption} />
							Include caption on PNG
						</label>
					</div>
				{/if}

				<div class="results-wrap">
					<table class="results-table" aria-label="Chart placements">
						<thead>
							<tr>
								<th scope="col">Planet</th>
								<th scope="col">Sign</th>
								<th scope="col">Degree</th>
								<th scope="col">House</th>
								<th scope="col">Retrograde</th>
								{#if showEnnead}
									<th scope="col">Ennead square</th>
								{/if}
							</tr>
						</thead>
						<tbody>
							{#each allRows as row (row.key)}
								<tr
									class:row--in-sign={selectedSign === row.signIndex}
									class:row--active={activeRow === row.key}
									tabindex="0"
									role="button"
									aria-label={`${row.name}, ${SIGNS[row.signIndex].name} ${formatDegree(
										row.degree
									)}, house ${row.house}`}
									on:click={() => onRowClick(row)}
									on:keydown={(e) => onRowKeydown(e, row)}
								>
									<td>
										<span class="glyph" class:glyph--angle={row.kind === 'angle'}>
											{row.glyph}
										</span>
										{row.name}
									</td>
									<td>
										<span class="glyph">{SIGNS[row.signIndex].glyph}</span>
										{SIGNS[row.signIndex].name}
									</td>
									<td>{formatDegree(row.degree)}</td>
									<td>{row.house}</td>
									<td>{row.retrograde ? '℞' : '—'}</td>
									{#if showEnnead}
										<td>
											{#if row.enneadOrder !== null}
												<a
													href={`/magic/squares?order=${row.enneadOrder}`}
													on:click|stopPropagation
												>
													Square of {row.enneadOrder}
												</a>
											{:else}
												—
											{/if}
										</td>
									{/if}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>

				{#if showAspects}
					<div class="aspects-list" aria-label="Aspects">
						<span class="aspects-title">Aspects</span>
						{#if aspects.length === 0}
							<span class="muted">No major aspects within orb.</span>
						{:else}
							{#each aspects as a (`${a.a}-${a.b}`)}
								<span class="aspect-chip">
									{glyphFor(a.a)}
									{a.glyph}
									{glyphFor(a.b)}
									<small>{a.orb.toFixed(1)}°</small>
								</span>
							{/each}
						{/if}
					</div>
				{/if}

				<ThemaReading
					{chart}
					{mode}
					{aspects}
					chartSummary={trackingSummary}
					birthInfo={committedBirthInfo}
				/>
			</div>

			<aside class="detail-panel" aria-live="polite">
				{#if selectedInfo}
					<div class="sign-head">
						<span class="sign-glyph" aria-hidden="true">{selectedInfo.glyph}</span>
						<div>
							<h3>{selectedInfo.name}</h3>
							<p class="sign-letters">{selectedInfo.letters}</p>
							<p class="sign-phrase">{selectedInfo.phrase}</p>
						</div>
					</div>

					<dl class="sign-meta">
						<div>
							<dt>Ruling planet</dt>
							<dd>
								{selectedInfo.ruler}
								<span class="glyph">{PLANET_BY_KEY[selectedInfo.rulerKey].glyph}</span>
							</dd>
						</div>
						<div>
							<dt>Element</dt>
							<dd>{selectedInfo.element}</dd>
						</div>
						<div>
							<dt>Combined Platonic meaning</dt>
							<dd>{selectedInfo.combinedMeaning}</dd>
						</div>
						<div>
							<dt>Qumranic light ratio</dt>
							<dd>
								{selectedInfo.lightRatio.replace(':', ' : ')}
								<span class="ratio-note">Light : Darkness</span>
							</dd>
						</div>
						{#if showBody}
							<div>
								<dt>Body region ruled</dt>
								<dd>
									{selectedInfo.bodyRegion} ·
									<a href={selectedInfo.bodyHref}>{selectedInfo.bodyView} →</a>
								</dd>
							</div>
						{/if}
					</dl>

					<div class="letter-glosses">
						<h4>Letters &amp; Cratylus gloss</h4>
						<div class="letter-gloss-list">
							{#each selectedLetterRecords as letter (letter.glyph)}
								<div class="letter-gloss">
									<div class="letter-gloss-head">
										<span class="letter-gloss-glyph" aria-hidden="true">{letter.glyph}</span>
										<span class="letter-gloss-name">{letter.name}</span>
										<span class="letter-gloss-meta">
											{letter.transliteration} · {letter.number_value}
										</span>
									</div>
									{#if letter.cratylus_gloss}
										<p class="letter-gloss-text">{letter.cratylus_gloss}</p>
										{#if letter.cratylus_citation}
											<p class="letter-citation">{letter.cratylus_citation}</p>
										{/if}
									{:else}
										<p class="letter-gloss-text">{letter.working_definition}</p>
										<p class="letter-citation letter-citation--discussion">
											Working definition from the Magic Squares page · open for discussion
										</p>
									{/if}
								</div>
							{/each}
						</div>
					</div>

					<div class="sign-planets">
						<h4>Planets in {selectedInfo.name}</h4>
						{#if planetsInSelected.length === 0}
							<p class="muted">No planets in this sign.</p>
						{:else}
							<ul class="planet-list">
								{#each planetsInSelected as p (p.key)}
									<li>
										<div class="planet-line">
											<button
												type="button"
												class="planet-chip"
												class:active={activeRow === p.key}
												on:click={() => onRowClick(p)}
											>
												<span class="glyph">{p.glyph}</span>
												{p.name}
												{formatDegree(p.degree)}
												{#if p.retrograde}℞{/if}
											</button>
											<span class="planet-meta">House {p.house}</span>
										</div>
										{#if showEnnead && p.enneadOrder !== null}
											<a class="ennead-link" href={`/magic/squares?order=${p.enneadOrder}`}>
												Square of {p.enneadOrder} →
											</a>
										{/if}
									</li>
								{/each}
							</ul>
						{/if}
						{#if anglesInSelected.length}
							<p class="angles-in">
								{anglesInSelected.map((a) => `${a.name}: ${formatDegree(a.degree)}`).join(' · ')}
							</p>
						{/if}
					</div>
					<p class="discuss-link">
						<a
							href="https://github.com/nousacademy/nousacademy.github.io/discussions"
							target="_blank"
							rel="noopener noreferrer"
						>
							Discuss this sign →
						</a>
					</p>
				{:else}
					<div class="detail-empty">
						<p class="detail-empty-title">Choose a wedge</p>
						<p>
							Click any of the twelve wedges on the wheel to read its sign, Greek letter pair,
							phrase, ruling planet, element, body region and any planets placed in that sign. Click
							a row in the table to highlight its wedge.
						</p>
						<p class="muted">
							Wedge 0 opens with Aries (ΑΒ) and the wheel closes at Pisces (ΨΩ). The gold ASC marker
							on the rim shows the Ascendant.
						</p>
					</div>
				{/if}
			</aside>
		</div>
	</div>
</section>

<style>
	.thema-page {
		background: #221420;
		color: #f4ead8;
		min-height: calc(100vh - 56px);
		padding: 28px 20px 72px;
		box-sizing: border-box;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
	}
	.thema-page :global(*:focus-visible) {
		outline-color: #f0d060 !important;
	}
	.thema-inner {
		max-width: 1120px;
		margin: 0 auto;
	}
	.thema-head {
		max-width: 820px;
	}
	.thema-kicker {
		margin: 0 0 8px;
		font-size: 0.72rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: #f0d060;
		font-weight: 600;
	}
	h1 {
		margin: 0 0 12px;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: clamp(2rem, 4vw, 2.85rem);
		font-weight: 500;
		line-height: 1.08;
		color: #f7ecd0;
	}
	h1 span {
		display: block;
		margin-top: 6px;
		font-size: 0.44em;
		font-style: italic;
		font-weight: 400;
		letter-spacing: 0.02em;
		color: #e3c87e;
	}
	.thema-lead {
		margin: 0 0 14px;
		font-size: 0.96rem;
		line-height: 1.68;
		color: #d9cdb8;
		max-width: 760px;
	}

	.calc-card {
		margin: 22px 0 0;
		padding: 18px;
		border: 1px solid rgba(240, 208, 96, 0.25);
		border-radius: 14px;
		background: rgba(255, 255, 255, 0.045);
	}
	.calc-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px 16px;
		align-items: start;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-width: 0;
	}
	.field--wide {
		grid-column: 1 / -1;
	}
	.field-label {
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #cfc2aa;
	}
	.field input {
		width: 100%;
		box-sizing: border-box;
		min-height: 42px;
		padding: 9px 12px;
		border: 1px solid rgba(240, 208, 96, 0.32);
		border-radius: 8px;
		background: #2c1b28;
		color: #f4ead8;
		font: inherit;
		font-size: 0.9rem;
		color-scheme: dark;
	}
	.field input::placeholder {
		color: #a898a6;
	}
	.field input:focus {
		border-color: #f0d060;
	}
	.field-hint {
		font-size: 0.76rem;
		line-height: 1.45;
		color: #b8aa96;
	}
	.field input.place-input--valid {
		border-color: rgba(240, 208, 96, 0.75);
	}
	.field-attribution {
		font-size: 0.68rem;
		line-height: 1.4;
		color: #9c8f7e;
	}
	.place-selected {
		font-size: 0.78rem;
		line-height: 1.4;
		color: #f0d060;
	}
	.place-error {
		font-size: 0.78rem;
		line-height: 1.45;
		color: #e3c87e;
	}
	.manual-coords {
		margin: 0;
	}
	.manual-coords summary {
		width: fit-content;
		padding: 4px 0;
		font-size: 0.78rem;
		color: #cfc2aa;
		cursor: pointer;
	}
	.manual-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
		margin-top: 10px;
	}
	.city-field {
		position: relative;
	}
	.city-search {
		position: relative;
	}
	.city-list {
		position: absolute;
		top: calc(100% + 4px);
		left: 0;
		right: 0;
		z-index: 20;
		max-height: 260px;
		overflow-y: auto;
		border: 1px solid rgba(240, 208, 96, 0.4);
		border-radius: 8px;
		background: #2c1b28;
		box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
		padding: 4px;
	}
	.city-option {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		width: 100%;
		padding: 9px 10px;
		border: 0;
		border-radius: 6px;
		background: transparent;
		color: #f4ead8;
		font: inherit;
		font-size: 0.86rem;
		text-align: left;
		cursor: pointer;
	}
	.city-option:hover,
	.city-option:focus-visible,
	.city-option.is-active {
		background: rgba(240, 208, 96, 0.14);
	}
	.city-option small {
		flex: 0 0 auto;
		color: #b8aa96;
		font-size: 0.74rem;
	}
	.city-empty {
		margin: 0;
		padding: 10px;
		font-size: 0.82rem;
		color: #cfc2aa;
	}
	.calc-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		align-items: center;
		margin-top: 2px;
	}
	.btn {
		min-height: 44px;
		padding: 10px 18px;
		border-radius: 999px;
		font-family: inherit;
		font-size: 0.88rem;
		font-weight: 600;
		cursor: pointer;
		transition:
			background 0.15s ease,
			opacity 0.15s ease;
	}
	.btn-primary {
		border: 1px solid #f0d060;
		background: #f0d060;
		color: #221420;
	}
	.btn-primary:hover {
		background: #f7e08a;
	}
	.btn-secondary {
		border: 1px solid rgba(240, 208, 96, 0.5);
		background: transparent;
		color: #f0d060;
	}
	.btn-secondary:hover {
		background: rgba(240, 208, 96, 0.12);
	}
	.btn-small {
		min-height: 38px;
		padding: 7px 14px;
		font-size: 0.8rem;
	}
	.form-error {
		margin: 12px 0 0;
		padding: 9px 12px;
		border-radius: 8px;
		border: 1px solid rgba(240, 150, 130, 0.55);
		background: rgba(166, 58, 46, 0.25);
		color: #ffd9d0;
		font-size: 0.84rem;
	}

	.preset-note {
		margin: 18px 0 0;
		padding: 14px 16px;
		border-left: 2px solid #f0d060;
		border-radius: 0 10px 10px 0;
		background: rgba(240, 208, 96, 0.06);
	}
	.preset-note h2 {
		margin: 0 0 6px;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.05rem;
		font-weight: 500;
		color: #f7ecd0;
	}
	.preset-note p {
		margin: 0;
		font-size: 0.86rem;
		line-height: 1.65;
		color: #d9cdb8;
	}
	.preset-note em {
		color: #f0d060;
		font-style: italic;
	}

	.layers-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 10px;
		margin: 20px 0 14px;
	}
	.layers-label {
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #cfc2aa;
		margin-right: 2px;
	}
	.layer-toggle {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-height: 36px;
		padding: 5px 12px;
		border: 1px solid rgba(240, 208, 96, 0.28);
		border-radius: 999px;
		font-size: 0.82rem;
		color: #f4ead8;
		cursor: pointer;
		user-select: none;
	}
	.layer-toggle:hover {
		background: rgba(240, 208, 96, 0.08);
	}
	.layer-toggle input {
		width: 16px;
		height: 16px;
		margin: 0;
		accent-color: #f0d060;
	}

	.chart-layout {
		display: grid;
		grid-template-columns: minmax(0, 1.55fr) minmax(280px, 0.8fr);
		gap: 20px;
		align-items: start;
	}
	.chart-main {
		min-width: 0;
		padding: 16px;
		border: 1px solid rgba(240, 208, 96, 0.18);
		border-radius: 16px;
		background: rgba(255, 255, 255, 0.03);
	}
	.wheel-head {
		margin-bottom: 8px;
	}
	.wheel-head h2 {
		margin: 0;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.12rem;
		font-weight: 500;
		line-height: 1.35;
		color: #f7ecd0;
		overflow-wrap: anywhere;
	}
	.chart-note {
		margin: 6px 0 0;
		font-size: 0.78rem;
		line-height: 1.5;
		color: #e3c87e;
	}
	.export-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 10px;
		margin: 12px 0 4px;
	}
	.sigil-controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
		margin: 2px 0 4px;
	}
	.sigil-caption-toggle {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-height: 36px;
		font-size: 0.8rem;
		color: #f4ead8;
		cursor: pointer;
		user-select: none;
	}
	.sigil-caption-toggle input {
		width: 16px;
		height: 16px;
		margin: 0;
		accent-color: #f0d060;
	}
	.export-error {
		color: #ffd9d0;
		font-size: 0.8rem;
	}

	.results-wrap {
		margin-top: 16px;
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
	}
	.results-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.86rem;
	}
	.results-table th {
		padding: 8px 10px;
		text-align: left;
		font-size: 0.68rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #cfc2aa;
		border-bottom: 1px solid rgba(240, 208, 96, 0.35);
		white-space: nowrap;
	}
	.results-table td {
		padding: 9px 10px;
		border-bottom: 1px solid rgba(240, 208, 96, 0.12);
		white-space: nowrap;
	}
	.results-table tbody tr {
		cursor: pointer;
		transition: background 0.12s ease;
	}
	.results-table tbody tr:hover {
		background: rgba(240, 208, 96, 0.07);
	}
	.results-table tbody tr.row--in-sign {
		background: rgba(166, 58, 46, 0.26);
	}
	.results-table tbody tr.row--active {
		background: rgba(240, 208, 96, 0.15);
		box-shadow: inset 3px 0 0 #f0d060;
	}
	.results-table a {
		color: #f0d060;
		text-decoration: underline;
		text-underline-offset: 2px;
	}
	.glyph {
		font-family: 'Apple Symbols', 'Segoe UI Symbol', 'Noto Sans Symbols 2', 'DejaVu Sans', serif;
		color: #f0d060;
		margin-right: 4px;
	}
	.glyph--angle {
		font-family: inherit;
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.04em;
	}

	.aspects-list {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 7px;
		margin-top: 14px;
	}
	.aspects-title {
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #cfc2aa;
		margin-right: 2px;
	}
	.aspect-chip {
		padding: 4px 10px;
		border: 1px solid rgba(240, 208, 96, 0.2);
		border-radius: 999px;
		background: rgba(240, 208, 96, 0.07);
		font-size: 0.8rem;
		color: #f4ead8;
	}
	.aspect-chip small {
		margin-left: 3px;
		color: #b8aa96;
		font-size: 0.72rem;
	}

	.detail-panel {
		position: sticky;
		top: 76px;
		padding: 18px;
		border: 1px solid rgba(240, 208, 96, 0.25);
		border-radius: 16px;
		background: rgba(255, 255, 255, 0.045);
		min-width: 0;
	}
	.detail-empty-title {
		margin: 0 0 8px;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.1rem;
		color: #f7ecd0;
	}
	.detail-empty p {
		margin: 0 0 10px;
		font-size: 0.86rem;
		line-height: 1.62;
		color: #d9cdb8;
	}
	.detail-empty p:last-child {
		margin-bottom: 0;
	}
	.sign-head {
		display: flex;
		align-items: center;
		gap: 14px;
		padding-bottom: 12px;
		border-bottom: 1px solid rgba(240, 208, 96, 0.2);
	}
	.sign-glyph {
		font-family: 'Apple Symbols', 'Segoe UI Symbol', 'Noto Sans Symbols 2', 'DejaVu Sans', serif;
		font-size: 2.5rem;
		line-height: 1;
		color: #f0d060;
	}
	.sign-head h3 {
		margin: 0;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.4rem;
		font-weight: 500;
		color: #f7ecd0;
	}
	.sign-letters {
		margin: 2px 0 0;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1rem;
		font-weight: 600;
		letter-spacing: 0.12em;
		color: #f0d060;
	}
	.sign-phrase {
		margin: 2px 0 0;
		font-size: 0.8rem;
		font-style: italic;
		color: #cfc2aa;
	}
	.sign-meta {
		margin: 12px 0 0;
		display: grid;
		gap: 9px;
	}
	.sign-meta div {
		padding-top: 8px;
		border-top: 1px solid rgba(240, 208, 96, 0.1);
	}
	.sign-meta div:first-child {
		border-top: 0;
		padding-top: 0;
	}
	.sign-meta dt {
		font-size: 0.66rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #b8aa96;
	}
	.sign-meta dd {
		margin: 2px 0 0;
		font-size: 0.88rem;
		line-height: 1.5;
		color: #f4ead8;
	}
	.ratio-note {
		margin-left: 6px;
		font-size: 0.74rem;
		color: #b8aa96;
	}
	.sign-meta a {
		color: #f0d060;
		text-decoration: underline;
		text-underline-offset: 2px;
	}
	.letter-glosses {
		margin-top: 16px;
		padding-top: 12px;
		border-top: 1px solid rgba(240, 208, 96, 0.2);
	}
	.letter-glosses h4 {
		margin: 0 0 8px;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 0.98rem;
		font-weight: 500;
		color: #f7ecd0;
	}
	.letter-gloss-list {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.letter-gloss {
		padding-top: 10px;
		border-top: 1px solid rgba(240, 208, 96, 0.1);
	}
	.letter-gloss:first-child {
		padding-top: 0;
		border-top: 0;
	}
	.letter-gloss-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 7px;
	}
	.letter-gloss-glyph {
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.2rem;
		font-weight: 600;
		color: #f0d060;
	}
	.letter-gloss-name {
		font-size: 0.88rem;
		font-weight: 600;
		color: #f4ead8;
	}
	.letter-gloss-meta {
		font-size: 0.74rem;
		color: #b8aa96;
	}
	.letter-gloss-text {
		margin: 4px 0 0;
		font-size: 0.83rem;
		line-height: 1.55;
		color: #e9deca;
	}
	.letter-citation {
		margin: 2px 0 0;
		font-size: 0.74rem;
		color: #f0d060;
	}
	.sign-planets {
		margin-top: 16px;
		padding-top: 12px;
		border-top: 1px solid rgba(240, 208, 96, 0.2);
	}
	.sign-planets h4 {
		margin: 0 0 8px;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 0.98rem;
		font-weight: 500;
		color: #f7ecd0;
	}
	.discuss-link {
		margin: 14px 0 0;
		padding-top: 12px;
		border-top: 1px solid rgba(240, 208, 96, 0.2);
		font-size: 0.8rem;
	}
	.discuss-link a {
		color: #f0d060;
		text-decoration: underline;
		text-underline-offset: 2px;
	}
	.muted {
		margin: 0;
		font-size: 0.82rem;
		line-height: 1.55;
		color: #b8aa96;
	}
	.planet-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.planet-list li {
		padding-top: 10px;
		border-top: 1px solid rgba(240, 208, 96, 0.1);
	}
	.planet-list li:first-child {
		border-top: 0;
		padding-top: 0;
	}
	.planet-line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 10px;
	}
	.planet-chip {
		padding: 0;
		border: 0;
		background: none;
		color: #f4ead8;
		font: inherit;
		font-size: 0.88rem;
		text-align: left;
		cursor: pointer;
	}
	.planet-chip:hover,
	.planet-chip.active {
		color: #f0d060;
	}
	.planet-meta {
		font-size: 0.76rem;
		color: #b8aa96;
	}
	.ennead-link {
		display: inline-block;
		margin-top: 4px;
		font-size: 0.78rem;
		color: #f0d060;
		text-decoration: underline;
		text-underline-offset: 2px;
	}
	.angles-in {
		margin: 10px 0 0;
		font-size: 0.78rem;
		color: #cfc2aa;
	}

	@media (max-width: 900px) {
		.chart-layout {
			grid-template-columns: minmax(0, 1fr);
		}
		.detail-panel {
			position: static;
			order: 2;
		}
		.chart-main {
			order: 1;
		}
	}
	@media (max-width: 640px) {
		.thema-page {
			padding: 20px 14px 56px;
		}
		.calc-card {
			padding: 14px;
		}
		.calc-grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.manual-grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.field--wide {
			grid-column: auto;
		}
		.calc-actions {
			flex-direction: column;
			align-items: stretch;
		}
		.calc-actions .btn {
			width: 100%;
		}
		.chart-main {
			padding: 10px;
		}
		.detail-panel {
			padding: 14px;
		}
		.results-table {
			font-size: 0.8rem;
		}
		.results-table th,
		.results-table td {
			padding: 7px 7px;
		}
		.export-row .btn {
			flex: 1 1 auto;
		}
	}
</style>
