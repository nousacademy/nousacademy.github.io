import type { BodymapDataset } from '../types';

// Converted from the original `title`/`view`/`regions`+`nodes` draft to the
// BodymapDataset shape. The torso region originally listed organs that this
// dataset does not define (stomach, liver, gall_bladder, spleen,
// small_intestine, large_intestine, bladder, kidneys, hands); makeSource
// rejects contains-references to unknown ids, so only the defined lower-limb
// nodes remain in `contains`.
export const plutarchIsisOsiris: BodymapDataset = {
    id: 'plutarch_isis_osiris',
    label: 'Plutarch — Isis & Osiris',
    entities: [
        {
            type: 'node',
            id: 'heart',
            tags: ['source:plutarch', 'figure:osiris', 'motif:sovereignty-memory'],
            title: 'Heart — Enduring Principle & Memory of Osiris',
            description:
                'Represents the core inner principle that persists through fragmentation and renewal in Plutarch’s philosophical interpretation of Osiris.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['source:plutarch', 'figure:isis', 'motif:breath-revival'],
            title: 'Lungs — Breath & Restorative Animation',
            description:
                'Tied to breath and vital animation as Isis revives Osiris through wind/breath and spellcraft in the myth.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['source:plutarch', 'figure:harpocrates', 'motif:weak-lower-limbs'],
            title: 'Left Foot — Harpocrates & Frailty of the Lower Limbs',
            description:
                'Reflects Plutarch’s note that Harpocrates came into the world premature and weak in his lower limbs—representing tender or incomplete growth before full maturation.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['source:plutarch', 'figure:harpocrates', 'motif:weak-lower-limbs'],
            title: 'Right Foot — Grounding & Untimely Birth',
            description:
                'Pairs with the left lower limb to ground the Harpocrates motif on the front silhouette.'
        }
    ]
};
