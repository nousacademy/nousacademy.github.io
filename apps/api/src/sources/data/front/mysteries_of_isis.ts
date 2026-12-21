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
