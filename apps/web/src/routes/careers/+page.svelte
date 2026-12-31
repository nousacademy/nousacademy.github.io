<script lang="ts">
	import { onMount } from 'svelte';
	import { Accordion } from 'bits-ui';
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';

	const APPLY_EMAIL = 'thinning-spleen39@bravealias.com';

	const description =
		'Work with Nous Academy: remote contributor, intern, and contract roles in ancient-tradition research, ancient languages, diagram design, frontend development, newsletter editing, and SEO.';

	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebPage',
		name: 'Work With Us — Nous Academy',
		url: `${SITE_URL}/careers`,
		description,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL }
	};

	type Role = {
		title: string;
		slug: string;
		badges: string[];
		summary: string;
		fits: string;
		send: string;
		intern?: boolean;
	};

	const roles: Role[] = [
		{
			title: 'Research Contributor, Ancient Traditions',
			slug: 'research-contributor-ancient-traditions',
			badges: ['Remote', 'Contributor', 'Per article'],
			summary:
				'Writes or co-writes articles in the house method: synopsis first, number and form first, each tradition kept in its own context, sources named.',
			fits: 'Background in Egyptology, classics, religious studies, or the history of mathematics. Articles are published under your name with full source credit.',
			send: 'A writing sample or published article, and a short note on the tradition and subject you would like to write about.'
		},
		{
			title: 'Ancient Languages Fact-Checker',
			slug: 'ancient-languages-fact-checker',
			badges: ['Remote', 'Per article'],
			summary:
				'Verifies translations, etymologies, and source claims before publication in Greek, Egyptian, Hebrew, or Sanskrit.',
			fits: 'Part-time, per article. Strong reading knowledge in one or more of those languages and careful source habits.',
			send: 'A short sample of source-checking, translation notes, or annotation work.'
		},
		{
			title: 'Diagram and Illustration Designer',
			slug: 'diagram-and-illustration-designer',
			badges: ['Remote', 'Contract'],
			summary: 'Magic squares, cubes, body maps, temple plans, and SVG interactives.',
			fits: 'Someone who can build clean, exact, labelled diagrams in our plum-and-gold system. Our articles live or die on their figures.',
			send: 'A portfolio link showing precise diagrams, maps, or information graphics.'
		},
		{
			title: 'Frontend Developer, Interactive Pages',
			slug: 'frontend-developer-interactive-pages',
			badges: ['Remote', 'Contract'],
			summary: 'Folding cubes, rotating discs, body-map explorers, and the analytics dashboard.',
			fits: 'Svelte or a comparable front-end stack, comfortable with SVG, animation, and data-driven pages. Contract, project-based.',
			send: 'A portfolio or GitHub link and a short note on relevant interactive work.'
		},
		{
			title: 'Newsletter and Community Editor',
			slug: 'newsletter-and-community-editor',
			badges: ['Remote', 'Part-time'],
			summary:
				'Turn each article into a Buttondown email, run the Instagram/Reel pipeline, and answer readers.',
			fits: 'Part-time. Clear writing, genuine interest in this material, and comfort with email and social publishing.',
			send: 'A short writing sample or note on how you would adapt one of our articles for the newsletter.'
		},
		{
			title: 'SEO and Distribution',
			slug: 'seo-and-distribution',
			badges: ['Remote', 'Contract'],
			summary: 'Search Console, keywords, backlinks, and repurposing articles for social.',
			fits: 'Practical SEO and distribution experience with respect for the material. Part-time or contract.',
			send: 'A portfolio, results, or a short sample plan for distributing a Nous Academy article.'
		},
		{
			title: 'Research Intern, Ancient Traditions',
			slug: 'research-intern-ancient-traditions',
			badges: ['Remote', 'Internship', 'Academic credit'],
			summary:
				'Assists with research, source gathering, and article preparation in the house method.',
			fits: 'Students or early-career researchers in Egyptology, classics, religious studies, or the history of mathematics. This is an academic-credit internship, not a paid position.',
			send: "A short writing sample, a CV or résumé, and your institution's credit requirements.",
			intern: true
		}
	];

	let openRoles: string[] = [];
	let copiedRole = '';
	let copyTimer: ReturnType<typeof setTimeout> | null = null;

	function mailtoFor(role: Role): string {
		return `mailto:${APPLY_EMAIL}?subject=${encodeURIComponent(role.title)}`;
	}

	function roleHash(role: Role): string {
		return `#role-${role.slug}`;
	}

	function roleFromHash(): Role | undefined {
		if (typeof window === 'undefined') return undefined;
		const raw = window.location.hash.replace(/^#/, '');
		if (!raw) return undefined;
		let slug = raw;
		try {
			slug = decodeURIComponent(raw);
		} catch {
			// use raw hash
		}
		if (slug.startsWith('role-')) slug = slug.slice(5);
		return roles.find((role) => role.slug === slug);
	}

	function syncFromHash() {
		const role = roleFromHash();
		if (!role) return;
		if (!openRoles.includes(role.title)) openRoles = [...openRoles, role.title];
		requestAnimationFrame(() => {
			const element = document.getElementById(`role-${role.slug}`);
			element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		});
	}

	async function shareRole(role: Role) {
		const url = `${window.location.origin}${window.location.pathname}${roleHash(role)}`;
		if (typeof navigator.share === 'function') {
			try {
				await navigator.share({ title: `${role.title} — Nous Academy`, url });
				return;
			} catch (error) {
				if ((error as DOMException)?.name === 'AbortError') return;
			}
		}
		try {
			await navigator.clipboard.writeText(url);
			copiedRole = role.slug;
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				copiedRole = '';
				copyTimer = null;
			}, 2200);
		} catch {
			window.prompt('Copy this role link:', url);
		}
	}

	onMount(() => {
		syncFromHash();
		window.addEventListener('hashchange', syncFromHash);
		return () => window.removeEventListener('hashchange', syncFromHash);
	});
</script>

<Seo title="Work With Us — Nous Academy" {description} path="/careers" {jsonLd} />

<section class="careers">
	<header class="careers-hero">
		<h1>Work With Us</h1>
		<p class="careers-intro">Nous Academy is small, remote, and growing.</p>
		<div class="principles" aria-label="Working at Nous Academy">
			<span>Remote</span>
			<span>Contributor &amp; contract</span>
			<span>No full-time roles yet</span>
		</div>
	</header>

	<Accordion.Root type="multiple" bind:value={openRoles} class="roles-grid">
		{#each roles as role (role.title)}
			<div class="role-anchor" id={`role-${role.slug}`}>
				<Accordion.Item
					value={role.title}
					class={`role-card${role.intern ? ' role-card--intern' : ''}`}
				>
					<Accordion.Header class="role-header">
						<Accordion.Trigger class="role-trigger">
							<span class="role-title-row">
								<span class="role-title">{role.title}</span>
								<span class="chev" aria-hidden="true">+</span>
							</span>
							<span class="badges">
								{#each role.badges as badge (badge)}
									<span class:badge--credit={badge === 'Academic credit'} class="badge"
										>{badge}</span
									>
								{/each}
							</span>
							<span class="role-summary">{role.summary}</span>
							<span class="details-hint">Details</span>
						</Accordion.Trigger>
					</Accordion.Header>
					<Accordion.Content class="role-content">
						<div class="role-details">
							<p><strong>Who it fits:</strong> {role.fits}</p>
							<p><strong>What you send:</strong> {role.send}</p>
							<div class="role-actions">
								<a class="apply-button" href={mailtoFor(role)}>Apply by email</a>
								<button type="button" class="share-button" on:click={() => shareRole(role)}>
									{copiedRole === role.slug ? 'Link copied' : 'Share role'}
								</button>
							</div>
						</div>
					</Accordion.Content>
				</Accordion.Item>
			</div>
		{/each}
	</Accordion.Root>

	<section class="apply-band" aria-labelledby="apply-band-title">
		<h2 id="apply-band-title">
			Don&apos;t see your role? If you work in these traditions, write to us.
		</h2>
		<p>
			Nous Academy is small, remote, and growing. There are no full-time positions yet; current
			openings are contributor, intern, and contract roles.
		</p>
		<a class="apply-band-link" href={`mailto:${APPLY_EMAIL}`}>{APPLY_EMAIL}</a>
	</section>
</section>

<style>
	.careers {
		max-width: 760px;
		margin: 0 auto;
		padding: 40px 20px 72px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #1d1a16;
	}

	.careers-hero h1 {
		margin: 0;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 2rem;
		font-weight: 600;
		line-height: 1.15;
		color: #221420;
	}

	.careers-intro {
		margin: 12px 0 0;
		font-size: 1rem;
		line-height: 1.6;
		color: #3d3832;
	}

	.principles {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 18px;
	}

	.principles span {
		padding: 6px 12px;
		border: 1px solid #c9a227;
		border-radius: 999px;
		background: #f8f6f1;
		font-size: 0.78rem;
		font-weight: 500;
		letter-spacing: 0.02em;
		color: #7a5a12;
	}

	:global(.roles-grid) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: 16px;
		margin-top: 28px;
	}

	.role-anchor {
		min-width: 0;
		scroll-margin-top: 78px;
	}

	:global(.role-card) {
		border: 1px solid rgba(34, 20, 32, 0.18);
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 6px 18px rgba(40, 32, 20, 0.05);
		overflow: hidden;
	}

	:global(.role-card--intern) {
		border-color: #c9a86a;
		background: #fffaf0;
	}

	:global(.role-header) {
		margin: 0;
	}

	:global(.role-trigger) {
		display: block;
		width: 100%;
		min-height: 44px;
		padding: 18px;
		border: none;
		background: transparent;
		text-align: left;
		font: inherit;
		color: inherit;
		cursor: pointer;
	}

	:global(.role-trigger:focus-visible) {
		outline: 2px solid #221420;
		outline-offset: -2px;
	}

	.role-title-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
	}

	.role-title {
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.15rem;
		font-weight: 600;
		line-height: 1.3;
		color: #221420;
	}

	.chev {
		flex: 0 0 auto;
		font-size: 1.25rem;
		font-weight: 400;
		line-height: 1;
		color: #7a5a12;
		transition: transform 180ms ease;
	}

	:global(.role-trigger[data-state='open']) .chev {
		transform: rotate(45deg);
	}

	.badges {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 12px;
	}

	.badge {
		padding: 3px 8px;
		border: 1px solid #c9a227;
		border-radius: 999px;
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.03em;
		line-height: 1.3;
		color: #7a5a12;
		background: #fffdf8;
		white-space: nowrap;
	}

	.badge--credit {
		background: #f3e3bd;
		color: #5b4115;
	}

	.role-summary {
		display: block;
		margin-top: 12px;
		font-size: 0.9rem;
		line-height: 1.6;
		color: #3d3832;
	}

	.details-hint {
		display: inline-block;
		margin-top: 14px;
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #7a5a12;
	}

	:global(.role-content) {
		overflow: hidden;
	}

	:global(.role-content[data-state='open']) {
		animation: careers-accordion-down 200ms ease-out;
	}

	:global(.role-content[data-state='closed']) {
		animation: careers-accordion-up 160ms ease-in;
	}

	@keyframes careers-accordion-down {
		from {
			height: 0;
			opacity: 0;
		}
		to {
			height: var(--bits-accordion-content-height);
			opacity: 1;
		}
	}

	@keyframes careers-accordion-up {
		from {
			height: var(--bits-accordion-content-height);
			opacity: 1;
		}
		to {
			height: 0;
			opacity: 0;
		}
	}

	.role-details {
		padding: 0 18px 18px;
		border-top: 1px solid #ece7df;
	}

	.role-details p {
		margin: 14px 0 0;
		font-size: 0.88rem;
		line-height: 1.65;
		color: #3d3832;
	}

	.role-details strong {
		font-weight: 500;
		color: #221420;
	}

	.role-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin-top: 16px;
	}

	.apply-button,
	.share-button {
		display: inline-block;
		padding: 8px 16px;
		border-radius: 999px;
		font-family: inherit;
		font-size: 0.8rem;
		font-weight: 500;
		line-height: 1.2;
		cursor: pointer;
		transition: background 120ms ease;
	}

	.apply-button {
		border: 1px solid #221420;
		background: #221420;
		color: #fff;
		text-decoration: none;
	}

	.apply-button:hover,
	.apply-button:focus-visible {
		background: #3a251f;
		color: #fff;
	}

	.share-button {
		border: 1px solid rgba(34, 20, 32, 0.25);
		background: transparent;
		color: #221420;
	}

	.share-button:hover,
	.share-button:focus-visible {
		border-color: #221420;
		background: #f8f6f1;
	}

	.apply-band {
		margin-top: 32px;
		padding: 26px 24px;
		border-radius: 16px;
		background: #221420;
		color: #f6f0e4;
	}

	.apply-band h2 {
		margin: 0;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.3rem;
		font-weight: 500;
		line-height: 1.35;
		color: #fff;
	}

	.apply-band p {
		margin: 10px 0 0;
		font-size: 0.9rem;
		line-height: 1.65;
		color: #e6dccb;
	}

	.apply-band-link {
		display: inline-block;
		max-width: 100%;
		box-sizing: border-box;
		margin-top: 16px;
		padding: 9px 16px;
		border: 1px solid #c9a227;
		border-radius: 999px;
		color: #f6e6c6;
		font-size: 0.82rem;
		font-weight: 500;
		text-decoration: none;
		overflow-wrap: anywhere;
	}

	.apply-band-link:hover,
	.apply-band-link:focus-visible {
		background: #c9a86a;
		color: #221420;
	}

	@media (max-width: 640px) {
		.careers {
			padding: 28px 14px 56px;
		}

		.careers-hero h1 {
			font-size: 1.7rem;
		}

		.apply-band {
			padding: 22px 18px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.chev,
		:global(.role-content[data-state='open']),
		:global(.role-content[data-state='closed']) {
			animation: none;
			transition: none;
		}
	}
</style>
