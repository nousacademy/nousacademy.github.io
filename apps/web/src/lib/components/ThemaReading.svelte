<script lang="ts">
	import { PUBLIC_API_BASE } from '$env/static/public';
	import { escort, type AnalyticsProps } from '$lib/analytics';
	import {
		PLANET_BY_KEY,
		SIGNS,
		formatDegree,
		type Aspect,
		type CastChart
	} from '$lib/magic/thema';
	import {
		buildFullReading,
		buildShortReading,
		type FullReading,
		type ShortReading
	} from '$lib/magic/themaReading';
	import { renderThemaSigilPngBase64 } from '$lib/magic/themaSigilExport';

	export let chart: CastChart;
	export let mode: 'preset' | 'birth' = 'preset';
	export let chartSummary = '';
	export let aspects: Aspect[] = [];
	export let birthInfo: {
		birth_date?: string;
		birth_time?: string;
		birth_place?: string;
		birth_lat?: number;
		birth_lon?: number;
		birth_tz?: string;
	} | null = null;

	let email = '';
	let unlockedEmail = '';
	let fullUnlocked = false;
	let formError = '';
	let sending = false;
	let sendError = '';
	let emailSent = false;

	$: shortReading = buildShortReading(chart) as ShortReading;
	$: fullReading = buildFullReading(chart) as FullReading;

	function buildEmailPayload(toEmail: string, sigilPngBase64: string) {
		const chartType = mode === 'preset' ? 'thema_mundi' : 'birth';
		const planets = chart.planets.map((p) => ({
			glyph: p.glyph,
			name: p.name,
			sign: SIGNS[p.signIndex].name,
			signGlyph: SIGNS[p.signIndex].glyph,
			degree: formatDegree(p.degree),
			house: p.house,
			retrograde: p.retrograde
		}));
		const asc = chart.angles[0];
		const mc = chart.angles[1];
		const chartPayload = {
			ascendant: {
				name: 'Ascendant',
				sign: SIGNS[asc.signIndex].name,
				signGlyph: SIGNS[asc.signIndex].glyph,
				degree: formatDegree(asc.degree),
				house: asc.house
			},
			midheaven: {
				name: 'Midheaven',
				sign: SIGNS[mc.signIndex].name,
				signGlyph: SIGNS[mc.signIndex].glyph,
				degree: formatDegree(mc.degree),
				house: mc.house
			},
			planets,
			aspects: aspects.map(
				(a) =>
					`${PLANET_BY_KEY[a.a].glyph} ${a.glyph} ${PLANET_BY_KEY[a.b].glyph} ${a.type} · ${a.orb.toFixed(1)}°`
			)
		};
		return {
			email: toEmail,
			chart_type: chartType,
			title: mode === 'preset' ? 'Thema Mundi' : 'Birth chart',
			chart_summary: chartSummary,
			...(sigilPngBase64 ? { sigil_png_base64: sigilPngBase64 } : {}),
			chart: chartPayload,
			reading: {
				rising: fullReading.rising,
				sun: fullReading.sun,
				moon: fullReading.moon,
				loadedWedgesHeading: fullReading.loadedWedgesHeading,
				loadedWedges: fullReading.loadedWedges,
				planetsLead: fullReading.planetsLead,
				planetPlacements: fullReading.planetPlacements,
				aspects: fullReading.aspects,
				constitution: fullReading.constitution,
				bodyIntro: fullReading.bodyIntro,
				bodyLinks: fullReading.bodyLinks,
				axis: fullReading.axis,
				wordCount: fullReading.wordCount
			}
		};
	}

	async function sendReadingEmail(address: string) {
		sending = true;
		sendError = '';
		emailSent = false;
		try {
			let sigilPngBase64 = '';
			try {
				sigilPngBase64 = await renderThemaSigilPngBase64(chart.planets, chart.ascendant, aspects);
			} catch {
				sigilPngBase64 = '';
			}
			const res = await fetch(`${PUBLIC_API_BASE}/api/v1/thema/email`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(buildEmailPayload(address, sigilPngBase64))
			});
			const data = (await res.json().catch(() => null)) as {
				error?: { message?: string };
			} | null;
			if (!res.ok) {
				throw new Error(
					data?.error?.message || 'Could not send your reading email. Please try again.'
				);
			}
			emailSent = true;
		} catch (err) {
			sendError =
				err instanceof Error ? err.message : 'Could not send your reading email. Please try again.';
		} finally {
			sending = false;
		}
	}

	function handleUnlock(event: SubmitEvent) {
		event.preventDefault();
		const trimmed = email.trim();
		if (!trimmed) {
			formError = 'Enter an email address to send the full reading.';
			return;
		}
		formError = '';
		unlockedEmail = trimmed;
		fullUnlocked = true;
		escort('reading_full_unlocked', { path: '/magic/thema' });
		const chartEvent: AnalyticsProps = {
			path: '/magic/thema',
			email: trimmed,
			chart_type: mode === 'preset' ? 'thema_mundi' : 'birth',
			chart_summary: chartSummary,
			...(birthInfo ?? {})
		};
		escort('chart_tracked', chartEvent);
		void sendReadingEmail(trimmed);
	}
</script>

<section class="thema-reading" aria-labelledby="thema-reading-title">
	<header class="reading-head">
		<p class="reading-kicker">
			{mode === 'preset' ? 'Thema Mundi · demo reading' : 'Chart reading'}
		</p>
		<h3 id="thema-reading-title">
			{mode === 'preset' ? 'The world chart reading' : 'Your chart reading'}
		</h3>
	</header>

	<div class="short-reading">
		<div>
			<h4>The Rising</h4>
			<p>{shortReading.rising}</p>
		</div>
		<div>
			<h4>Sun</h4>
			<p>{shortReading.sun}</p>
		</div>
		<div>
			<h4>Moon</h4>
			<p>{shortReading.moon}</p>
		</div>
	</div>

	{#if !fullUnlocked}
		<div class="reading-capture">
			<h3>Send my full reading</h3>
			<ul class="capture-points">
				<li>Full reading on this page immediately</li>
				<li>Copy by email with your chart summary</li>
				<li>Occasional essays</li>
				<li>Unsubscribe anytime</li>
			</ul>

			<form class="capture-form" on:submit={handleUnlock}>
				<label class="sr-only" for="thema-reading-email">Email address</label>
				<input
					id="thema-reading-email"
					type="email"
					name="email"
					placeholder="you@example.com"
					autocomplete="email"
					required
					bind:value={email}
				/>
				<button type="submit">Send my full reading</button>
			</form>
			{#if formError}
				<p class="form-error" role="alert">{formError}</p>
			{/if}
			<p class="fine-print">
				We will email your full reading to this address. Your email and chart details are stored so
				we can follow up. Unsubscribe anytime.
				<a href="/privacy">Privacy policy</a>.
			</p>
		</div>
	{:else}
		<div class="full-reading" aria-live="polite">
			<p class="unlock-note" role="status">
				{#if sending}
					Sending your full reading to {unlockedEmail}…
				{:else if sendError}
					Full reading unlocked for {unlockedEmail}. {sendError}
					<button
						type="button"
						class="retry-email"
						disabled={sending}
						on:click={() => sendReadingEmail(unlockedEmail)}
					>
						Try sending again
					</button>
				{:else if emailSent}
					Full reading unlocked and emailed to {unlockedEmail}.
				{:else}
					Full reading unlocked for {unlockedEmail}.
				{/if}
			</p>

			<div class="full-section">
				<h4>The Rising</h4>
				<p>{fullReading.rising}</p>
			</div>

			<div class="full-section">
				<h4>Sun and Moon</h4>
				<p>{fullReading.sun}</p>
				<p>{fullReading.moon}</p>
			</div>

			<div class="full-section">
				<h4>{fullReading.loadedWedgesHeading}</h4>
				{#each fullReading.loadedWedges as text}
					<p>{text}</p>
				{/each}
				<p>{fullReading.planetsLead}</p>
				{#each fullReading.planetPlacements as text}
					<p>{text}</p>
				{/each}
			</div>

			<div class="full-section">
				<h4>Aspects</h4>
				{#each fullReading.aspects as text}
					<p>{text}</p>
				{/each}
			</div>

			<div class="full-section">
				<h4>Constitution</h4>
				<p>{fullReading.constitution}</p>
			</div>

			<div class="full-section">
				<h4>The Body</h4>
				<p>{fullReading.bodyIntro}</p>
				<ul class="body-links">
					{#each fullReading.bodyLinks as link}
						<li>
							<a href={link.href} title={link.view}>
								{link.region} <span aria-hidden="true">→</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>

			<div class="full-section">
				<h4>The Axis</h4>
				<p>{fullReading.axis}</p>
			</div>
		</div>
	{/if}
</section>

<style>
	.thema-reading {
		margin-top: 18px;
		padding: 18px;
		border: 1px solid rgba(240, 208, 96, 0.22);
		border-radius: 16px;
		background: rgba(255, 255, 255, 0.035);
	}
	.reading-head {
		margin-bottom: 12px;
	}
	.reading-kicker {
		margin: 0 0 4px;
		font-size: 0.68rem;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: #f0d060;
	}
	.reading-head h3 {
		margin: 0;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.16rem;
		font-weight: 500;
		color: #f7ecd0;
	}
	.short-reading {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 14px;
	}
	.short-reading h4,
	.full-section h4 {
		margin: 0 0 6px;
		font-size: 0.67rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #f0d060;
	}
	.short-reading p,
	.full-reading p {
		margin: 0 0 8px;
		font-size: 0.86rem;
		line-height: 1.62;
		color: #e9deca;
	}
	.short-reading p {
		margin-bottom: 0;
	}

	.reading-capture {
		margin-top: 16px;
		padding-top: 16px;
		border-top: 1px solid rgba(240, 208, 96, 0.18);
	}
	.reading-capture h3 {
		margin: 0 0 8px;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.05rem;
		font-weight: 500;
		color: #f7ecd0;
	}
	.capture-points {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 16px;
		margin: 0 0 12px;
		padding: 0;
		list-style: none;
		font-size: 0.8rem;
		line-height: 1.45;
		color: #cfc2aa;
	}
	.capture-points li {
		position: relative;
		padding-left: 10px;
	}
	.capture-points li::before {
		content: '·';
		position: absolute;
		left: 0;
		color: #f0d060;
	}
	.capture-form {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.capture-form input[type='email'] {
		flex: 1 1 220px;
		min-width: 0;
		min-height: 42px;
		padding: 9px 12px;
		box-sizing: border-box;
		border: 1px solid rgba(240, 208, 96, 0.32);
		border-radius: 999px;
		background: #2c1b28;
		color: #f4ead8;
		font: inherit;
		font-size: 0.88rem;
	}
	.capture-form input[type='email']::placeholder {
		color: #a898a6;
	}
	.capture-form input[type='email']:focus {
		border-color: #f0d060;
	}
	.capture-form button {
		flex: 0 0 auto;
		min-height: 42px;
		padding: 9px 18px;
		border: 1px solid #f0d060;
		border-radius: 999px;
		background: #f0d060;
		color: #221420;
		font: inherit;
		font-size: 0.86rem;
		font-weight: 600;
		cursor: pointer;
	}
	.capture-form button:hover {
		background: #f7e08a;
	}
	.form-error {
		margin: 8px 0 0;
		color: #ffd9d0;
		font-size: 0.82rem;
	}
	.fine-print {
		margin: 10px 0 0;
		font-size: 0.74rem;
		line-height: 1.5;
		color: #b8aa96;
	}
	.fine-print a {
		color: #f0d060;
		text-decoration: underline;
		text-underline-offset: 2px;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	.full-reading {
		margin-top: 16px;
		padding-top: 16px;
		border-top: 1px solid rgba(240, 208, 96, 0.25);
	}
	.unlock-note {
		margin: 0 0 14px;
		padding: 9px 12px;
		border-left: 2px solid #f0d060;
		border-radius: 0 8px 8px 0;
		background: rgba(240, 208, 96, 0.08);
		font-size: 0.8rem;
		line-height: 1.5;
		color: #f0d060;
	}
	.retry-email {
		margin-left: 6px;
		padding: 3px 10px;
		border: 1px solid rgba(240, 208, 96, 0.45);
		border-radius: 999px;
		background: transparent;
		color: #f0d060;
		font: inherit;
		font-size: 0.76rem;
		cursor: pointer;
	}
	.retry-email:hover {
		background: rgba(240, 208, 96, 0.12);
	}
	.full-section {
		margin-top: 14px;
	}
	.full-section:first-of-type {
		margin-top: 0;
	}
	.full-section p:last-child {
		margin-bottom: 0;
	}
	.body-links {
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
		margin: 8px 0 0;
		padding: 0;
		list-style: none;
	}
	.body-links a {
		display: inline-block;
		padding: 5px 10px;
		border: 1px solid rgba(240, 208, 96, 0.25);
		border-radius: 999px;
		background: rgba(240, 208, 96, 0.07);
		color: #f0d060;
		font-size: 0.78rem;
		line-height: 1.35;
		text-decoration: none;
	}
	.body-links a:hover,
	.body-links a:focus-visible {
		background: rgba(240, 208, 96, 0.16);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	@media (max-width: 760px) {
		.thema-reading {
			padding: 14px;
		}
		.short-reading {
			grid-template-columns: minmax(0, 1fr);
		}
		.capture-form {
			flex-direction: column;
			align-items: stretch;
		}
		.capture-form input[type='email'],
		.capture-form button {
			flex: 0 0 auto;
			width: 100%;
		}
	}
</style>
