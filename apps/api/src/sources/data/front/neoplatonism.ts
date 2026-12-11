import type { BodymapDataset } from '../types';

// Converted from the original `title`/`view`/`regions`+`nodes` draft to the
// BodymapDataset shape. The torso region originally also listed organs that
// this dataset does not define (gall bladder, spleen, intestines, bladder,
// kidneys, hands); makeSource rejects contains-references to unknown ids, so
// only defined nodes remain. The source id stays `neoplatonism_microcosm`.
export const neoplatonism: BodymapDataset = {
    id: 'neoplatonism_microcosm',
    label: 'Neoplatonism — Microcosm',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:neoplatonism', 'tradition:platonism', 'layer:intellective-luminous'],
            title: 'Head — Intellect (Nous), Vision & Luminous Vehicle',
            description:
                'Represents the upper microcosmic sphere associated with rational contemplation, sight, and the luminous vehicle (augoeides okhema) oriented toward intelligible forms and the Good.',
            contains: ['left_eyebrow', 'right_eyebrow']
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:neoplatonism', 'layer:psychic-pneumatic'],
            title: 'Thoracic / Vital Center — Soul (Psyche) & Pneumatic Vehicle',
            description:
                'Mediates between upper intellect and lower bodily process through vital breath (pneuma), animating motion, and soul-activity across the living microcosm.',
            contains: ['heart', 'lungs']
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tradition:neoplatonism', 'layer:corporeal-logoi'],
            title: 'Torso & Limbs — Corporeal Order, Logoi & Appetitive Matter',
            description:
                'Reflects the lower, formative, and material domain where seminal principles (logoi spermatikoi) shape bodily organs and limbs subject to motion, appetite, and external contact.',
            contains: ['stomach', 'liver', 'left_foot', 'right_foot']
        },
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['tradition:neoplatonism', 'motif:vision-ascent', 'vehicle:augoeides'],
            title: 'Left Brow / Upper Eye Arch — Perception as Threshold to Intellect',
            description:
                'Anchored to the upper front eye/brow zone as a bridge from sensible perception toward higher contemplation and intelligible light.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['tradition:neoplatonism', 'motif:noetic-clarity', 'vehicle:augoeides'],
            title: 'Right Brow / Upper Eye Arch — Clarity & Contemplative Focus',
            description:
                'Pairs with the left brow/eye node to represent focused discernment and the turn of attention inward and upward.'
        },
        {
            type: 'node',
            id: 'heart',
            tags: ['tradition:neoplatonism', 'motif:vital-center', 'figure:psyche'],
            title: 'Heart — Vital Core & Animating Principle',
            description:
                'Marks the central vital hub connecting inner soul-activity with bodily life and rhythmic circulation.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['tradition:neoplatonism', 'motif:pneuma-breath', 'vehicle:pneumatikon'],
            title: 'Lungs — Pneuma & Breath Mediation',
            description:
                'Represents breath (pneuma) and the subtle pneumatic mediation between soul and corporeal embodiment.'
        },
        {
            type: 'node',
            id: 'stomach',
            tags: ['tradition:neoplatonism', 'motif:nutritive-process', 'layer:corporeal'],
            title: 'Stomach — Assimilation & Lower Appetitive Function',
            description:
                'Tied to digestion and bodily sustenance—the lower corporeal processes that support life in the sensible realm without themselves constituting intellect.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['tradition:neoplatonism', 'motif:formative-heat', 'layer:corporeal-logoi'],
            title: 'Liver — Formative Vitality & Bodily Sustenance',
            description:
                'Anchored in the upper-right abdomen to represent vital warmth, nourishment, and formative bodily energy.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['tradition:neoplatonism', 'motif:embodied-contact', 'layer:corporeal'],
            title: 'Left Foot — Grounding & Sensible Contact',
            description:
                'Represents physical grounding and direct contact with the material world on the front silhouette.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['tradition:neoplatonism', 'motif:embodied-contact', 'layer:corporeal'],
            title: 'Right Foot — Stance & Spatial Movement',
            description:
                'Pairs with the left foot node to complete the lower-limb grounding anchor on the front view.'
        }
    ]
};
