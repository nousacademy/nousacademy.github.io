import type { BodymapDataset } from '../types';

// Converted from the original `title`/`view`/`regions`+`nodes` draft to the
// BodymapDataset shape. The torso region originally also listed organs this
// dataset does not define (liver, gall bladder, spleen, intestines, bladder,
// kidneys); makeSource rejects contains-references to unknown ids, so only
// defined nodes remain.
export const mithraismMysteriesDataset: BodymapDataset = {
    id: 'mithraism_mysteries',
    label: 'Mithraism — Seven Grades & Tauroctony',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:mithraism', 'source:tertullian', 'source:ostia-felicissimus', 'grade:heliodromus-pater'],
            title: 'Head — Brow Branding, Crown Refusal & Solar/Saturnian Apex',
            description:
                'Covers the forehead, brow, and crown where Mithraic initiation marks allegiance and rank—specifically the forehead mark noted by Tertullian, the Miles casting aside a sword-offered crown ("Mithras is my crown"), and the radiate solar crown of the Heliodromus and Phrygian cap of the Pater.',
            contains: ['left_eyebrow', 'right_eyebrow']
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:mithraism', 'source:santa-prisca', 'source:porphyry-de-antro', 'grade:leo-perses'],
            title: 'Thoracic / Vital Center — Fire Purification, Honey & Oath',
            description:
                'Covers the chest and breath center associated with the middle-to-upper grades (Leo under Jupiter and Perses under the Moon), ritual acclamations, honey purification (used in place of water for Leo initiates per Porphyry), and binding cultic oaths.',
            contains: ['heart', 'lungs']
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tradition:mithraism', 'source:jerome-ep-107', 'source:ostia-felicissimus', 'motif:tauroctony-dadophoroi'],
            title: 'Torso, Hands & Feet — Seven-Rung Ladder & Ascending/Descending Poles',
            description:
                'Covers the trunk and extremities across the seven-grade planetary ascent (Corax/Mercury, Nymphus/Venus, Miles/Mars, Leo/Jupiter, Perses/Moon, Heliodromus/Sun, Pater/Saturn), the dagger-and-nostril grip of the Tauroctony, and the torchbearer polarity of Cautes (raised torch) and Cautopates (lowered torch).',
            contains: ['stomach', 'left_hand', 'right_hand', 'left_foot', 'right_foot']
        },
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['tradition:mithraism', 'grade:perses', 'planet:moon', 'motif:luna-nocturnal'],
            title: 'Left Brow — Perses (Moon) & Nocturnal Sight',
            description:
                'Tied to the fifth grade, Perses (governed by the Moon, symbolized by the crescent and curved blade at Ostia), and the lunar pole watching the Tauroctony from the upper right of the cave relief.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['tradition:mithraism', 'grade:heliodromus', 'planet:sun', 'source:tertullian'],
            title: 'Right Brow — Heliodromus (Sun) & Forehead Seal',
            description:
                'Tied to the sixth grade, Heliodromus ("Sun-Runner", symbolized by the radiate solar crown and whip), alongside Tertullian’s testimony that Mithras marks initiates upon the forehead.'
        },
        {
            type: 'node',
            id: 'heart',
            tags: ['tradition:mithraism', 'grade:leo', 'planet:jupiter', 'motif:dexiosis-pact'],
            title: 'Heart — Leo (Jupiter), Fire & Sacred Pact',
            description:
                'Anchored at the chest for the fourth grade, Leo (governed by Jupiter, associated with thunderbolt and fire-shovel) and the Mithraic handshake/pact (dexiosis) binding initiates as syndexioi ("united by the handshake").'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['tradition:mithraism', 'grade:corax', 'planet:mercury', 'source:santa-prisca'],
            title: 'Lungs — Corax (Mercury) & Ritual Acclamation',
            description:
                'Connected to voiced liturgical acclamations ("Nama") and the first grade, Corax (the Raven, governed by Mercury), who carries the divine command in the Tauroctony and serves at the ritual meal.'
        },
        {
            type: 'node',
            id: 'stomach',
            tags: ['tradition:mithraism', 'motif:cult-banquet', 'source:porphyry-de-antro'],
            title: 'Stomach — Cultic Banquet & Honey Purification',
            description:
                'Represents the shared ritual meal reclining on the side benches (podia) of the Mithraeum—reenacting the banquet of Mithras and Sol—and Porphyry’s note that Leo initiates had their hands and tongues purified with honey.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['tradition:mithraism', 'motif:tauroctony-grip', 'grade:miles'],
            title: 'Left Hand — Restraining Grip & Shield',
            description:
                'Reflects the iconographic division of action in the Tauroctony, where Mithras’s left hand seizes the bull’s nostrils while his right hand strikes, as well as the defensive arming of the Miles (Soldier) grade under Mars.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['tradition:mithraism', 'motif:dexiosis-dagger', 'grade:pater'],
            title: 'Right Hand — Dexiosis Handshake, Dagger & Pater’s Staff',
            description:
                'Represents the right-hand clasp of fellowship (dexiosis), the sacrificial dagger of the Tauroctony, and the staff/sickle held by the Pater (Father, seventh grade under Saturn).'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['tradition:mithraism', 'motif:cautopates-descent', 'source:porphyry-de-antro'],
            title: 'Left Foot — Cautopates & Soul Descent',
            description:
                'Linked to the torchbearer Cautopates (torch pointed downward) and Porphyry’s reading of the Mithraic cave as an image of cosmic descent and generation.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['tradition:mithraism', 'motif:cautes-ascent', 'source:ostia-felicissimus'],
            title: 'Right Foot — Cautes & Stepping Up the Seven-Rung Aisle',
            description:
                'Linked to the torchbearer Cautes (torch pointed upward) and the physical act of walking across the seven planetary mosaic panels from the Mithraeum door toward the Tauroctony.'
        }
    ]
};
