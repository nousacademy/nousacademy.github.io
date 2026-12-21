import type { BodymapDataset } from '../types';

export const tibetanBookOfTheDead: BodymapDataset = {
    id: 'tibetan_book_of_the_dead',
    label: 'Tibetan Book of the Dead (Bardo Thödol)',
    font: 'Noto Sans Tibetan',
    entities: [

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