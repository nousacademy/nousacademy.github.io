import type { BodymapDataset } from '../types';

// Converted from the original `title`/`view`/`regions`+`nodes` draft to the
// BodymapDataset shape. The torso region originally also listed organs this
// dataset does not define (stomach, liver, gall bladder, spleen, intestines,
// bladder, kidneys); makeSource rejects contains-references to unknown ids, so
// only the defined hand/foot nodes remain.
export const mysteriesOfIsis: BodymapDataset = {
    id: 'mysteries_of_isis',
    label: 'Mysteries of Isis',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['source:apuleius', 'tradition:mysteries-of-isis', 'motif:initiation-renewal'],
            title: 'Head — Brow Radiance, Lustral Cleansing & Rebirth',
            description:
                'Captures the initiatory imagery of Book XI of Apuleius’s Metamorphoses, from sea-cleansing and the moon-disc/serpent brow imagery of Isis to the palm-rayed crown of the newly initiated.',
            contains: ['left_eyebrow', 'right_eyebrow']
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['source:apuleius', 'tradition:mysteries-of-isis', 'motif:devotion-revelation'],
            title: 'Thoracic / Vital Center — Secret Vow, Breath & Inner Awakening',
            description:
                'Represents the inward pledge, awe, and emotional shift from fear and confinement to quiet joy and devotion during temple initiation.',
            contains: ['heart', 'lungs']
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['source:apuleius', 'tradition:mysteries-of-isis', 'motif:posture-threshold'],
            title: 'Torso, Hands & Feet — Upright Restoration & Ritual Threshold',
            description:
                'Ties bodily form, hands, and feet to shedding animal/appetitive bondage, assuming upright human posture, and crossing the sacred threshold into initiation.',
            contains: ['left_hand', 'right_hand', 'left_foot', 'right_foot']
        },
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['source:apuleius', 'motif:brow-disc-serpent', 'symbol:lunar'],
            title: 'Left Brow / Upper Eye Arch — Nocturnal Vision & Brow Disc',
            description:
                'Anchored to the upper brow zone on the front view to evoke the luminous moon-like disc and flanking serpent imagery in Isis’s nocturnal apparition.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['source:apuleius', 'motif:solar-crown-initiate', 'symbol:renewal'],
            title: 'Right Brow / Upper Eye Arch — Initiatory Illumination',
            description:
                'Paired with the opposite brow zone to represent post-initiation clarity and solar/palm-rayed renewal.'
        },
        {
            type: 'node',
            id: 'heart',
            tags: ['source:apuleius', 'motif:guarded-secret', 'rite:voluntary-death'],
            title: 'Heart — Guarded Mystery & Inner Devotion',
            description:
                'Reflects the admonition to keep sacred mysteries locked deep within the heart across the rite of voluntary death and rebirth.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['source:apuleius', 'motif:prayer-invocation', 'rite:purification'],
            title: 'Lungs — Invocation, Lamentation & Renewed Breath',
            description:
                'Connected to prayer, voiced invocation, and the transition from distress to calm, silent joy upon transformation.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['source:apuleius', 'motif:ritual-emblem', 'emblem:libation-vessel'],
            title: 'Left Hand — Sacred Vessel & Processional Bearing',
            description:
                'Anchored on the front silhouette to represent ritual implements and sacred offerings borne in Isiac processions.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['source:apuleius', 'motif:ritual-emblem', 'emblem:sistrum'],
            title: 'Right Hand — Sistrum & Rhythmic Motion',
            description:
                'Pairs with the left hand to evoke the sistrum and active ritual movement in the temple procession.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['source:apuleius', 'motif:upright-posture', 'rite:threshold'],
            title: 'Left Foot — Upright Stance & Sanctuary Threshold',
            description:
                'Represents standing upright after shedding animal form and stepping across the threshold of initiation.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['source:apuleius', 'motif:palm-slippers', 'rite:threshold'],
            title: 'Right Foot — Grounded Step & Victory Emblem',
            description:
                'Pairs with the left foot to ground the lower-limb/threshold transition on the front view.'
        }
    ]
};
