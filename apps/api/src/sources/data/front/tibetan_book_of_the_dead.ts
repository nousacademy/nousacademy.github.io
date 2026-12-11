import type { BodymapDataset } from '../types';

export const tibetanBookOfTheDead: BodymapDataset = {
    id: 'tibetan_book_of_the_dead',
    label: 'Tibetan Book of the Dead (Bardo Thödol)',
    font: 'Noto Sans Tibetan',
    entities: [
        // 3 primary regions
        {
            type: 'region',
            id: 'head',
            tags: ['tibetan:dung-khang', 'bardo:chonyid', 'deities:wrathful'],
            title: 'Dung-Khang — Conch-Shell House of Wrathful Luminosity',
            description:
                'In the Bardo Thödol, the brain cavity (dung-khang) is the seat of the 58 Wrathful Deities (Herukas)—fierce, luminous expressions of compassion that appear during the Chönyid Bardo alongside the crown exit (tsang-buk) of consciousness.',
            contains: [
                'left_eye',
                'right_eye',
                'left_eyebrow',
                'right_eyebrow',
                'left_ear',
                'right_ear',
                'left_nostril',
                'right_nostril',
                'mouth'
            ]
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tibetan:snying-ga', 'bardo:chikhai', 'deities:peaceful'],
            title: 'Snying-Ga — Heart Mandala of the Peaceful Deities',
            description:
                'The central nexus of the subtle channels (rtsa) and the seat of the 42 Peaceful Deities of the five Buddha families. At death, the outer elements dissolve inward here, unveiling the Ground Clear Light (Ösel).',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tibetan:byung-ba', 'bardo:sidpa', 'dissolution:elements'],
            title: 'Byung-Ba — Elemental Vessel & Karmic Winds',
            description:
                'Governs the four material elements (Earth, Water, Fire, Wind) whose sequential collapse marks the stages of dying, as well as the karmic winds (las-rlung) that propel consciousness toward rebirth in the Sidpa Bardo.',
            contains: [
                'stomach',
                'liver',
                'left_hand',
                'right_hand',
                'left_foot',
                'right_foot'
            ]
        },

        // Diaphragm / chest nodes
        {
            type: 'node',
            id: 'heart',
            tags: ['tibetan:thig-le', 'luminosity:clear-light', 'buddha:vairocana'],
            title: 'Thig-Le — Indestructible Drop & Ground Clear Light',
            description:
                'At the center of the heart channel-wheel rests the indestructible drop (mi-shigs-pa’i thig-le), where consciousness meets the fundamental Clear Light (gzhi’i ’od-gsal) at the moment of death.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['tibetan:rlung', 'element:wind', 'dissolution:breath'],
            title: 'Rlung — Subtle Winds & Cessation of Outer Breath',
            description:
                'Carries the life-sustaining wind (srog-rlung); when exhalation lengthens and stops, Fire dissolves into Wind before consciousness enters the inner bardo.'
        },

        // Head sensory nodes
        {
            type: 'node',
            id: 'left_eye',
            tags: ['tibetan:mig', 'element:earth', 'vision:mirage'],
            title: 'Left Mig — Dissolution of Earth & Mirage Vision',
            description:
                'As the Earth element sinks into Water, sight dims and the dying perceive the shimmering inner sign of a desert mirage.'
        },
        {
            type: 'node',
            id: 'right_eye',
            tags: ['tibetan:mig', 'luminosity:five-lights', 'buddha:amitabha'],
            title: 'Right Mig — Beholding the Five Wisdom Lights',
            description:
                'Governs recognition of the dazzling five-colored wisdom rays (ye-shes lnga) as projections of one’s own Buddha-nature rather than external threats.'
        },
        {
            type: 'node',
            id: 'left_ear',
            tags: ['tibetan:rna-ba', 'element:water', 'sound:thunder'],
            title: 'Left Rna-Ba — Hearing the Roar of Dharmata',
            description:
                'Endures the overwhelming natural sound of Reality (chos-nyid kyi rang-sgra)—described in the text as roaring like a thousand simultaneous thunderclaps.'
        },
        {
            type: 'node',
            id: 'right_ear',
            tags: ['tibetan:rna-ba', 'liberation:hearing', 'instruction:thodol'],
            title: 'Right Rna-Ba — Portal of Liberation Through Hearing',
            description:
                'The primary ritual gateway of the Bardo Thödol: a teacher or friend speaks the text clearly near the ear to remind the consciousness of its true nature.'
        },
        {
            type: 'node',
            id: 'left_nostril',
            tags: ['tibetan:sna', 'channel:rkang-ma', 'energy:lunar'],
            title: 'Left Sna — Lunar Channel (Rkyang-Ma)',
            description:
                'Terminus of the left white channel (rkyang-ma / ida), governing cooling, lunar, and receptive subtle currents.'
        },
        {
            type: 'node',
            id: 'right_nostril',
            tags: ['tibetan:sna', 'channel:ro-ma', 'energy:solar'],
            title: 'Right Sna — Solar Channel (Ro-Ma)',
            description:
                'Terminus of the right red channel (ro-ma / pingala), governing warming, solar, and active subtle currents.'
        },
        {
            type: 'node',
            id: 'mouth',
            tags: ['tibetan:kha', 'speech:mantra', 'dissolution:dryness'],
            title: 'Kha — Seat of Mantra & Drying of Fluids',
            description:
                'Marks the dissolution of the Water element into Fire as tongue and lips dry, while serving as the vehicle for refuge prayers and seed-syllables.'
        },
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['tibetan:smin-ma', 'bardo:chonyid', 'luminosity:five-lights'],
            title: 'Left Smin-Ma — Brow Arch & Emerging Luminosity',
            description:
                'Frames the upper visual field during the Chönyid Bardo as luminous rays and mandala forms manifest.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['tibetan:smin-ma', 'deities:wrathful', 'bardo:chonyid'],
            title: 'Right Smin-Ma — Brow Arch & Wrathful Vision',
            description:
                'Paired with the left brow above the eyes as fierce, radiant bardo visions arise from inner awareness.'
        },

        // Torso & limb nodes
        {
            type: 'node',
            id: 'stomach',
            tags: ['tibetan:pho-ba', 'element:fire', 'dissolution:warmth'],
            title: 'Pho-Ba — Digestive Fire & Withdrawal of Heat',
            description:
                'Anchor of bodily warmth (gtum-mo / digestive fire); during dying, heat withdraws from the extremities toward the core as Fire dissolves into Wind.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['tibetan:mchin-pa', 'emotion:anger', 'wisdom:mirror-like'],
            title: 'Mchin-Pa — Transmutation of Anger into Mirror-Like Wisdom',
            description:
                'In the five-skandha / five-poison mandala of the Bardo Thödol, raw aggression and aversion are recognized and liberated into the clear blue light of Mirror-Like Wisdom (Akshobhya).'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['tibetan:phyag', 'ritual:mudra', 'compassion:skillful-means'],
            title: 'Right Phyag — Gesture of Fearlessness & Skillful Means',
            description:
                'Reflects the enlightened mudras of the peaceful and wrathful mandalas, enacting active compassion (thabs).'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['tibetan:phyag', 'ritual:bell', 'wisdom:emptiness'],
            title: 'Left Phyag — Bearer of the Wisdom Bell (Dril-Bu)',
            description:
                'Holds the ritual bell symbolizing emptiness and transcendent wisdom (shes-rab) paired with skillful means.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['tibetan:zhabs', 'ascent:pure-land', 'transference:phowa'],
            title: 'Right Zhabs — Step Toward Pure Realm Liberation',
            description:
                'Represents decisive upward orientation—aligned with consciousness transference (’pho-ba) toward a pure Buddha-field.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['tibetan:zhabs', 'descent:samsara', 'karma:wandering'],
            title: 'Left Zhabs — Step Driven by Karmic Winds',
            description:
                'Symbolizes unguided wandering in the Sidpa Bardo when consciousness is blown by habitual karma toward the six realms of rebirth.'
        }
    ]
};