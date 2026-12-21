import type { BodymapDataset } from '../types';

// Converted from the original `title`/`view`/`regions`+`nodes` draft to the
// BodymapDataset shape. The torso region originally also listed organs that
// this dataset does not define (gall bladder, spleen, intestines, bladder,
// kidneys, hands); makeSource rejects contains-references to unknown ids, so
// only defined nodes remain. The source id stays `neoplatonism_microcosm`.
export const neoplatonism: BodymapDataset = {
    id: 'neoplatonism',
    label: 'Neoplatonism — Microcosm',
    entities: [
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
