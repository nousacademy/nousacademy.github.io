<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from '$lib/seo';

	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: SITE_NAME,
		alternateName: `${SITE_NAME} — ${SITE_TAGLINE}`,
		url: SITE_URL,
		description: DEFAULT_DESCRIPTION,
		inLanguage: 'en'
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
	<div class="sr-only">
		<h1>Nous Academy — An interactive atlas of symbolic anatomy</h1>
		<p>
			Nous Academy is an interactive atlas of symbolic anatomy — a study of the human body as
			microcosm. It brings together classical, philosophical, religious, and esoteric traditions
			that mapped the soul, the cosmos, and the body onto one another. Each knowledge set presents
			its own symbolic anatomy through a shared diagram of the front and back of the body, with
			nodes marking the organs, senses, limbs, and centers each tradition treats as meaningful.
			Select a knowledge set, then explore the body as a living map of perception, breath, speech,
			vital force, initiation, and transformation.
		</p>

		<h2>Front and back views of the symbolic body</h2>
		<p>
			The atlas is organized around two interactive views. The front of the body gathers the
			regions most often associated with awareness, speech, breath, digestion, and the organs of
			the chest and abdomen. The back of the body gathers the spine, skull, shoulders, and soles —
			the posterior axis that many traditions treat as the seat of ascent, orientation, and
			hidden structure. In both views, every clickable node belongs to the selected knowledge
			set. Clicking a node opens a detailed note with the tradition’s terms, symbolic
			correspondences, and sources, so that the same anatomical point can be compared across
			cultures and schools.
		</p>

		<h2>Knowledge sets across traditions</h2>
		<h3>Ancient Near Eastern and Mediterranean traditions</h3>
		<p>
			The atlas includes Sefer Yetzirah, Hekhalot literature, and the Qumran Physiognomy and
			Zodiac Man, alongside Egyptian and Greek sources. The Egyptian Book of the Dead maps the
			body’s members to divine guardians and afterlife geography, while Greek traditions include
			Homer’s Odyssey, Orphic poetry, the Dionysian tradition, the Eleusinian Mysteries,
			Plutarch’s Isis and Osiris, and the Mysteries of Isis. These sets explore how myth,
			ritual, and initiation assigned meaning to the head, heart, eyes, hands, feet, and organs of
			vital passage.
		</p>

		<h3>Philosophical and cosmological systems</h3>
		<p>
			Plato’s Phaedrus presents the soul as a charioteer and pair of winged horses, with the body
			as a vehicle of recollection and divine madness. Neoplatonism describes the body as a
			microcosm animated by emanation and return. Pythagorean harmony links the body and cosmos
			through ratio, number, and musical interval, while Mithraism arranges initiation grades
			and the tauroctony into a ladder of ascent and descent. Gnosticism sets the pneumatic
			spark against the deficiency of the kenoma, and the Tibetan Book of the Dead maps the
			dissolution of elements and consciousness through the body’s subtle centers.
		</p>

		<h3>East Asian and Vedic traditions</h3>
		<p>
			Classical Chinese Qigong and Yangsheng traditions describe the organs, channels,
			acupuncture points, and dantian as a system of cultivation and circulation, with front and
			back views of the governing vessel. The Vedic and Upanishadic knowledge set presents the
			pranic winds, the central axis, the heart as the seat of vital breath, and the upward path
			of the soul, again in front and back anatomical views. Together these traditions show how
			breath, awareness, and subtle channels became a shared language for the living body.
		</p>

		<h2>Magic squares and ancient numerals</h2>
		<p>
			Beyond the atlas, Nous Academy includes a magic-squares generator that builds normal magic
			squares for every order from three by three up to ten by ten. Each square is tinted by its
			planetary correspondence and can display its numbers as Arabic numerals, Greek Milesian
			letters, or Phoenician letters. In the Greek mode, letters and magic constants open
			readings that connect the square’s arithmetic structure to articulation, ontology, and
			cosmology. The page invites visitors to compare the number patterns of the Lo Shu, the
			variables of larger squares, and the symbolic meanings attached to letters and numbers in
			ancient traditions.
		</p>

		<h2>Articles, store, and contact</h2>
		<p>
			The Articles section collects essays and research notes that explain the graphs, knowledge
			sets, and comparative themes behind the atlas. The Store offers a small selection of
			Nous Academy apparel with live shipping rates and secure checkout. A refund and return
			policy is published in the footer, and visitors with questions about the atlas, an order,
			or a collaboration can reach out through the contact page. Whether you arrive through a
			specific tradition or want to compare many at once, the atlas offers a direct way to read
			the body as a symbolic map of consciousness, cosmos, and culture.
		</p>

		<h2>How to explore and compare traditions</h2>
		<p>
			Begin with the front view to see how a tradition organizes the senses, the throat, the
			heart, the lungs, the organs of digestion, and the limbs. Switch between knowledge sets
			using the selector in the header to compare how the same point on the diagram — the head,
			the diaphragm, the navel, the hands, or the feet — carries different meanings in different
			systems. Then move to the back view to follow the spine and posterior body, where many
			traditions place the axis of ascent, the seat of the subtle channels, or the anatomical
			basis of posture and orientation. Each node explains its own terms and symbols, so the
			atlas can be read as a set of overlapping maps rather than a single fixed doctrine.
		</p>
		<p>
			The knowledge sets are drawn from primary texts and scholarly traditions, including
			scripture, hymns, dialogues, ritual manuals, and philosophical commentaries. Tags on each
			entity mark its tradition, source, element, planet, letter, number, or motif, making it
			possible to trace recurring themes across cultures. The atlas is intended for students of
			religion, philosophy, classics, and the history of the body, as well as for artists and
			readers who want to understand how symbolic anatomy shaped the ways people imagined
			themselves and the cosmos.
		</p>

		<nav aria-label="Explore">
			<a href="/front">Front of the Body</a>
			<a href="/back">Back of the Body</a>
			<a href="/magic-squares">Magic Squares</a>
			<a href="/articles">Articles</a>
			<a href="/store">Store</a>
			<a href="/contact">Contact</a>
		</nav>
	</div>
</section>

<style>
	.content {
		min-height: calc(100vh - 96px);
		background-image: url('/img/school-of-athens-hall.jpg');
		background-size: cover;
		background-position: center;
		background-repeat: no-repeat;
		position: relative;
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
</style>
