<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';

	const description =
		'How Nous Academy reads Western and Eastern traditions: Egypt as the source of the West, the Western gate, the Eastern opening, and reading openly without initiation.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebPage',
		name: 'How to Read — Nous Academy',
		url: `${SITE_URL}/how-to-read`,
		description,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL }
	};
</script>

<Seo title="How to Read — Nous Academy" {description} path="/how-to-read" {jsonLd} />

<section class="howto">
	<header class="howto-head">
		<h1>How to Read</h1>
		<p class="lead">
			Western thought begins in Egypt. Eastern thought begins in the open. This page explains the
			difference, and how Nous Academy reads both.
		</p>
	</header>

	<div class="howto-body">
		<section class="howto-section">
			<h2>Egypt, the source of the West</h2>
			<p>
				The Greeks said it themselves. Herodotus traced Greek gods, rites and geometry back to
				Egypt. Plato, in the Timaeus, has the priests of Sais tell Solon: &ldquo;You Greeks are
				children.&rdquo; Geometry came from measuring the land after the flood. Astronomy,
				medicine, the judgement of the soul, the 3-4-5 triangle: the Greeks who received these
				things named Egypt as their source.
			</p>
			<p>
				Western philosophy is Egyptian temple knowledge translated into Greek argument. What the
				temple held in image, number and form, Greece restated as reason. The source was never
				hidden by Egypt. It was hidden later, by the West itself.
			</p>
		</section>

		<section class="howto-section">
			<h2>The Western gate</h2>
			<p>
				Egypt guarded knowledge by priesthood. The script was difficult, the temples were closed,
				the names and passwords of the afterlife were power, and power is not published. Greece
				kept the pattern: the mysteries of Eleusis under oath of silence, Pythagoras screening
				students for years, Plato writing dialogues for the public and reserving the unwritten
				doctrines for the Academy.
			</p>
			<p>
				Rome completed the enclosure. When the Church became the state, the old teaching did not
				die. It changed clothes. Hermeticism, alchemy, Kabbalah, Rosicrucianism: coded language,
				symbol, allegory. A teaching that could be read wrongly by the wrong reader was written so
				that only initiates could read it at all.
			</p>
			<p class="maxim">The West published the creed and hid the path.</p>
		</section>

		<section class="howto-section">
			<h2>The Eastern opening</h2>
			<p>
				The East gated differently. Tantra is initiatory. Zen transmission is mind to mind.
				Daoist internal alchemy passed through secret lineages. The core was guarded everywhere.
			</p>
			<p>
				But the path was public. Buddhism taught in the vernacular, to anyone who would listen,
				because suffering is universal and the remedy must travel. Ethics, meditation and
				philosophy were spoken openly; only the esoteric core was held by lineage.
			</p>
			<p class="maxim">The East published the path and gated the core.</p>
		</section>

		<section class="howto-section">
			<h2>Two registers</h2>
			<p>The difference can be seen in two books of the dead.</p>
			<p>
				The Egyptian <em>Pert em Hru</em>, Spells for Going Forth by Day, explains nothing. It
				shows: a heart on a scale against a feather, fourteen witnesses in a row, twenty-eight
				uraei over a shrine, four sons rising on a lotus. The knowledge is in the arrangement, the
				counts, the positions, the names that must be known to pass each gate. In the judgement
				scene of Hunefer the numbers run 7 → 14 → 28 → 42, and the papyrus never says so. You must
				count.
			</p>
			<p>
				The Tibetan <em>Bardo Thödol</em>, Liberation through Hearing in the Intermediate State,
				does the opposite. It speaks to the dead by name, again and again: this is your own mind,
				recognize it, do not fear, go toward the bright light. Hearing alone is meant to liberate.
			</p>
			<p>
				Egypt shows. Tibet speaks. It is the same passage in opposite registers: the Western source
				encoded in form, the Eastern teaching spoken aloud.
			</p>
		</section>

		<section class="howto-section">
			<h2>How Nous Academy reads</h2>
			<p class="maxim">No initiation. No membership. No secrets for sale.</p>
			<p>
				These articles take the Western material, Egyptian, Greek, Hermetic, and read it the
				Eastern way: openly. The numbers are shown so you can verify them. Every line of the cube
				sums to 42; count it yourself. Sources are named. Each tradition is kept in its own context
				first, Greek in its context, Egyptian in its, and correlation comes after, never before.
			</p>
			<p>
				Where the temple guarded the name, we print the name. Where the mystery required an oath, we
				require only attention. The gate was never the teaching. The gate was what history built
				around it.
			</p>
			<p class="closing">Recognition instead of gatekeeping. That is the whole method.</p>
		</section>
	</div>
</section>

<style>
	.howto {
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

	h1 {
		margin: 0;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 2rem;
		font-weight: 600;
		line-height: 1.15;
		color: #221420;
	}

	.lead {
		margin: 14px 0 0;
		font-size: 1rem;
		line-height: 1.7;
		color: #3d3832;
	}

	.howto-body {
		display: grid;
		gap: 32px;
		margin-top: 34px;
	}

	.howto-section h2 {
		margin: 0 0 14px;
		font-size: 1.35rem;
		font-weight: 500;
		line-height: 1.3;
		color: #1d1a16;
	}

	.howto-section p {
		margin: 16px 0 0;
		font-size: 1rem;
		line-height: 1.75;
		color: #2f2a25;
	}

	.howto-section p:first-of-type {
		margin-top: 0;
	}

	.maxim {
		padding-left: 16px;
		border-left: 3px solid #c9a86a;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.12rem !important;
		line-height: 1.5 !important;
		color: #221420 !important;
	}

	.closing {
		margin-top: 26px !important;
		padding-top: 20px;
		border-top: 1px solid #e8e4dd;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.18rem !important;
		font-weight: 600;
		line-height: 1.5 !important;
		color: #221420 !important;
	}

	@media (max-width: 520px) {
		.howto {
			padding: 28px 16px 56px;
		}

		h1 {
			font-size: 1.7rem;
		}
	}
</style>
