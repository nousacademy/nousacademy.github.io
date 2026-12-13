export type ProductImage = { src: string; alt: string };

export type ProductDetail = { label: string; value: string };

export type ProductStorySection = { heading: string; paragraphs: string[] };

export type Product = {
	slug: string;
	name: string;
	price: string;
	lead: string;
	details: ProductDetail[];
	images: ProductImage[];
	story: ProductStorySection[];
};

export const PRODUCTS: Product[] = [
	{
		slug: 'taped-up-odd-cross',
		name: 'Taped Up Odd Cross of Saturn',
		price: '$50',
		lead: 'A black cotton t-shirt printed with the living-axis cross and the corner letters Δ, Β, Η, Ϝ.',
		details: [{ label: 'Color', value: 'Black' }],
		images: [
			{
				src: '/img/store-black-tee.jpg',
				alt: 'Black Nous Academy t-shirt with a white cross and the letters Δ, Β, Η and Ϝ'
			}
		],
		story: [
			{
				heading: 'The living axis',
				paragraphs: [
					'The cross forms the living axis — the path of Ares, where force rises through the center. Motion within. Law without.'
				]
			},
			{
				heading: 'The four corners',
				paragraphs: [
					'Δ, Β, Η and Ϝ stand at the corners — the domain of Hera, who orders the bounds and holds the frame.'
				]
			},
			{
				heading: 'The numbers',
				paragraphs: [
					'Β = 2 — duality, otherness, the feminine.',
					'Δ = 4 — the first three-dimensional solid (fire).',
					'Ϝ = 6 — the union of opposites, the first perfect number (earth).',
					'Η = 8 — the first cube, the World Soul (air).'
				]
			},
			{
				heading: 'Permutations of 20',
				paragraphs: [
					'The equation 2 + 4 + 6 + 8 = 20 brings together the four fundamental numbers — duality, foundation, perfection and harmony — to unlock the physical and geometrical nature of water as Plato describes it in the Timaeus.',
					'8 + 8 + 4 — two air particles plus one fire dissolve and reassemble into one water icosahedron.',
					'4 + 4 + 4 + 4 + 4 — pentadic symmetry: a fivefold recurrence of the tetrad, matching the five triangular faces meeting at every vertex of water.',
					'3 × 6 + 2 — six triangular principles bound by the polar axis of the indefinite dyad, giving water its fluid ability to shift states.',
					'10 + 10 — the dual tetractys: two complete universal matrices framing water as a mirror of the macrocosm.'
				]
			}
		]
	},
	{
		slug: 'sameness-difference-being',
		name: 'Sameness, Difference & Being — Burgundy Tee',
		price: '$24.99',
		lead: 'Sameness as Ouranus, Difference as Gaia, and Being as winged Kronos: the Greek creation myth printed in white on burgundy cotton.',
		details: [
			{ label: 'Brand', value: 'Nous Academy' },
			{ label: 'Color', value: 'Burgundy' },
			{ label: 'Fabric', value: '100% ring-spun cotton (Tultex)' },
			{ label: 'Condition', value: 'New, without tags' },
			{ label: 'Sizes', value: 'Various' }
		],
		images: [
			{
				src: '/img/store-burgundy-tee.jpg',
				alt: 'Person wearing the burgundy Nous Academy t-shirt with the Greek creation-myth print'
			},
			{
				src: '/img/store-burgundy-tee-detail.jpg',
				alt: 'Close-up of the white Greek creation-myth print on burgundy cotton'
			}
		],
		story: [
			{
				heading: 'Sameness — Ouranus',
				paragraphs: [
					'Sameness is pictured as Ouranus (sky) in a black robe, standing beside the Hekatonkheires (hundred-handed ones) and Cyclopes (circle-eyed). Ouranus has imprisoned the Hekatonkheires and Cyclopes in Tartarus (ignorance), though they are children of Gaia.'
				]
			},
			{
				heading: 'Difference — Gaia',
				paragraphs: [
					'Difference is pictured as Gaia in a white robe, standing over the Erinyes (violent passion, rage, madness), whose hair is made of poisonous serpents.'
				]
			},
			{
				heading: 'Being — Kronos',
				paragraphs: [
					'Being is pictured as a winged Kronos (time, mind) with a scythe in his right hand, delivering the final punch with his left. In myth, Kronos castrates Ouranus, and from his blood spring the Giants and the Erinyes.'
				]
			},
			{
				heading: 'The design',
				paragraphs: ['Inspired by Platonic philosophical discourse and ancient Greek mythology.']
			}
		]
	}
];

export function getProduct(slug: string): Product | undefined {
	return PRODUCTS.find((product) => product.slug === slug);
}
