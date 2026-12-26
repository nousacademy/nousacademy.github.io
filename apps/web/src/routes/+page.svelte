<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import NewsletterSignup from '$lib/components/NewsletterSignup.svelte';
	import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_UPDATED, SITE_URL } from '$lib/seo';

	const updatedLabel = new Date(`${SITE_UPDATED}T00:00:00Z`).toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'long',
		day: 'numeric',
		timeZone: 'UTC'
	});

	const jsonLd = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebSite',
				'@id': `${SITE_URL}/#website`,
				name: SITE_NAME,
				alternateName: `${SITE_NAME} — ${SITE_TAGLINE}`,
				url: SITE_URL,
				description: DEFAULT_DESCRIPTION,
				inLanguage: 'en'
			},
			{
				'@type': 'WebPage',
				'@id': `${SITE_URL}/#webpage`,
				url: `${SITE_URL}/`,
				name: 'Nous Academy — Interactive Atlas of Symbolic Anatomy',
				description: DEFAULT_DESCRIPTION,
				inLanguage: 'en',
				dateModified: SITE_UPDATED,
				isPartOf: { '@id': `${SITE_URL}/#website` }
			}
		]
	};
</script>

<Seo
	title="Nous Academy — Interactive Atlas of Symbolic Anatomy"
	description={DEFAULT_DESCRIPTION}
	path="/"
	{jsonLd}
	imageAlt="Raphael’s School of Athens — Nous Academy, an atlas of symbolic anatomy"
/>

<section class="content" aria-label="Raphael’s School of Athens — Nous Academy">
	<div class="hero-copy">
		<h1>Nous Academy — an interactive atlas of symbolic anatomy</h1>
		<p class="purpose">
			Mapping the human body as microcosm through classical, philosophical, and esoteric traditions.
		</p>
		<a class="cta" href="/human-body/front">Explore the Front of the Body</a>
		<p class="updated">
			Last updated <time datetime={SITE_UPDATED}>{updatedLabel}</time>
		</p>
	</div>
</section>

<section class="home-about" aria-labelledby="home-about-title">
	<div class="home-about-inner">
		<h2 id="home-about-title">About Nous Academy</h2>

		<p>
			Nous Academy is an interactive atlas of symbolic anatomy — a study of the human body as
			microcosm. It brings together classical, philosophical, religious, and esoteric traditions
			that mapped the soul, the cosmos, and the body onto one another. Each knowledge set presents
			its own symbolic anatomy through shared diagrams of the front, back, head, and subtle body,
			with nodes marking the organs, senses, limbs, and centers each tradition treats as meaningful.
			Select a knowledge set, then explore the body as a living map of perception, breath, speech,
			vital force, initiation, and transformation.
		</p>

		<h2>Front, back, head, and subtle views of the symbolic body</h2>
		<p>
			The atlas is organized around complementary views of the body. The <a href="/human-body/front"
				>front of the body</a
			>
			gathers the regions most often associated with awareness, speech, breath, digestion, and the organs
			of the chest and abdomen. The <a href="/human-body/back">back of the body</a> gathers the spine,
			skull, shoulders, and soles — the posterior axis that many traditions treat as the seat of ascent,
			orientation, and hidden structure. The <a href="/human-body/head">head</a> gathers the gates of
			perception, speech, and breath — ears, eyes, brows, nostrils, mouth, brain regions, and throat.
			The <a href="/human-body/subtle">subtle body</a> presents the luminous field of breath, channels,
			and centers through which life and consciousness circulate. In the interactive views, each
			clickable node belongs to the selected knowledge set. Clicking a node opens a detailed note with
			the tradition’s terms, symbolic correspondences, and sources, so that the same anatomical point
			can be compared across cultures and schools.
		</p>

		<h2>Knowledge sets across traditions</h2>
		<h3>Ancient Near Eastern and Mediterranean traditions</h3>
		<p>
			The atlas includes Sefer Yetzirah, Hekhalot literature, and the Qumran Physiognomy and Zodiac
			Man, alongside Egyptian and Greek sources. The Egyptian Book of the Dead maps the body’s
			members to divine guardians and afterlife geography, while Greek traditions include Homer’s
			Odyssey, Orphic poetry, the Dionysian tradition, the Eleusinian Mysteries, Plutarch’s Isis and
			Osiris, and the Mysteries of Isis. These sets explore how myth, ritual, and initiation
			assigned meaning to the head, heart, eyes, hands, feet, and organs of vital passage.
		</p>

		<h3>Philosophical and cosmological systems</h3>
		<p>
			Plato’s Phaedrus presents the soul as a charioteer and pair of winged horses, with the body as
			a vehicle of recollection and divine madness. Neoplatonism describes the body as a microcosm
			animated by emanation and return. Pythagorean harmony links the body and cosmos through ratio,
			number, and musical interval, while Mithraism arranges initiation grades and the tauroctony
			into a ladder of ascent and descent. Gnosticism sets the pneumatic spark against the
			deficiency of the kenoma, and the Tibetan Book of the Dead maps the dissolution of elements
			and consciousness through the body’s subtle centers.
		</p>

		<h3>East Asian and Vedic traditions</h3>
		<p>
			Classical Chinese Qigong and Yangsheng traditions describe the organs, channels, acupuncture
			points, and dantian as a system of cultivation and circulation, with front and back views of
			the governing vessel. The Vedic and Upanishadic knowledge set presents the pranic winds, the
			central axis, the heart as the seat of vital breath, and the upward path of the soul, again in
			front and back anatomical views. Together these traditions show how breath, awareness, and
			subtle channels became a shared language for the living body.
		</p>

		<h2>Magic squares and ancient numerals</h2>
		<p>
			Beyond the atlas, Nous Academy includes a <a href="/magic/squares">magic-squares generator</a> that
			builds normal magic squares for every order from three by three up to ten by ten. Each square is
			tinted by its planetary correspondence and can display its numbers as Arabic numerals, Greek Milesian
			letters, or Proto-Canaanite letters. In the Greek mode, letters and magic constants open readings
			that connect the square’s arithmetic structure to articulation, ontology, and cosmology. The page
			invites visitors to compare the number patterns of the Delphic square, the variables of larger squares,
			and the symbolic meanings attached to letters and numbers in ancient traditions.
		</p>

		<h2>Articles, store, and contact</h2>
		<p>
			The <a href="/articles">Articles section</a> collects essays and research notes that explain
			the graphs, knowledge sets, and comparative themes behind the atlas. The
			<a href="/store">Store</a>
			offers a small selection of Nous Academy apparel with live shipping rates and secure checkout. A
			refund and return policy is published in the footer, and visitors with questions about the atlas,
			an order, or a collaboration can reach out through the
			<a href="/contact">contact page</a>. Whether you arrive through a specific tradition or want
			to compare many at once, the atlas offers a direct way to read the body as a symbolic map of
			consciousness, cosmos, and culture.
		</p>

		<h2>How to explore and compare traditions</h2>
		<p>
			Begin with the front view to see how a tradition organizes the senses, the throat, the heart,
			the lungs, the organs of digestion, and the limbs. Switch between knowledge sets using the
			knowledge-set selector above the figure to compare how the same point on the diagram — the
			head, the diaphragm, the navel, the hands, or the feet — carries different meanings in
			different systems. Then move to the back view to follow the spine and posterior body, where
			many traditions place the axis of ascent, the seat of the subtle channels, or the anatomical
			basis of posture and orientation. Each node explains its own terms and symbols, so the atlas
			can be read as a set of overlapping maps rather than a single fixed doctrine.
		</p>
		<p>
			The knowledge sets are drawn from primary texts and scholarly traditions, including scripture,
			hymns, dialogues, ritual manuals, and philosophical commentaries. Tags on each entity mark its
			tradition, source, element, planet, letter, number, or motif, making it possible to trace
			recurring themes across cultures. The atlas is intended for students of religion, philosophy,
			classics, and the history of the body, as well as for artists and readers who want to
			understand how symbolic anatomy shaped the ways people imagined themselves and the cosmos.
		</p>
	</div>
</section>

<div class="home-newsletter">
	<NewsletterSignup source="homepage" />
</div>

<style>
	.content {
		min-height: calc(100vh - 48px);
		background-image: url('/img/main/school-of-athens-hall.jpg');
		background-size: cover;
		background-position: center;
		background-repeat: no-repeat;
		position: relative;
		display: flex;
		align-items: flex-end;
	}

	.content::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			180deg,
			rgba(18, 15, 12, 0) 0%,
			rgba(18, 15, 12, 0.08) 40%,
			rgba(18, 15, 12, 0.72) 74%,
			rgba(18, 15, 12, 0.9) 100%
		);
		pointer-events: none;
	}

	.hero-copy {
		position: relative;
		z-index: 1;
		width: 100%;
		max-width: 1100px;
		margin: 0 auto;
		padding: 40px 24px 52px;
		box-sizing: border-box;
		color: #fff;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
	}

	.hero-copy h1 {
		margin: 0;
		max-width: 760px;
		font-size: clamp(1.9rem, 4vw, 3rem);
		font-weight: 500;
		line-height: 1.12;
		letter-spacing: -0.01em;
		text-shadow: 0 2px 18px rgba(0, 0, 0, 0.35);
	}

	.purpose {
		margin: 14px 0 0;
		max-width: 600px;
		font-size: clamp(1rem, 1.5vw, 1.15rem);
		line-height: 1.55;
		color: rgba(255, 255, 255, 0.9);
		text-shadow: 0 1px 10px rgba(0, 0, 0, 0.35);
	}

	.cta {
		display: inline-block;
		margin-top: 24px;
		padding: 12px 22px;
		border-radius: 999px;
		background: #fff;
		color: #1d1a16;
		font-size: 0.95rem;
		font-weight: 500;
		text-decoration: none;
		box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
		transition:
			background 140ms ease,
			color 140ms ease;
	}

	.cta:hover {
		background: #3a2636;
		color: #fff;
	}

	.cta:focus-visible {
		outline: 2px solid #c9a86a;
		outline-offset: 2px;
	}

	.updated {
		margin: 14px 0 0;
		font-size: 0.78rem;
		color: rgba(255, 255, 255, 0.78);
		text-shadow: 0 1px 8px rgba(0, 0, 0, 0.35);
	}

	@media (max-width: 600px) {
		.hero-copy {
			padding: 28px 18px 88px;
		}

		.cta {
			padding: 11px 18px;
		}
	}

	.home-newsletter {
		max-width: 760px;
		margin: 0 auto;
		padding: 28px 20px 56px;
	}

	.home-about {
		padding: 48px 20px 8px;
	}

	.home-about-inner {
		max-width: 760px;
		margin: 0 auto;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #2a211b;
	}

	.home-about-inner h2 {
		margin: 34px 0 10px;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.35rem;
		font-weight: 600;
		line-height: 1.25;
		color: #221420;
	}

	.home-about-inner > h2:first-child {
		margin-top: 0;
	}

	.home-about-inner h3 {
		margin: 24px 0 8px;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.05rem;
		font-weight: 600;
		color: #221420;
	}

	.home-about-inner p {
		margin: 12px 0 0;
		font-size: 0.95rem;
		line-height: 1.75;
		color: #3d3832;
	}

	.home-about-inner a {
		color: #7a5c28;
		text-decoration: underline;
		text-underline-offset: 2px;
	}
</style>
