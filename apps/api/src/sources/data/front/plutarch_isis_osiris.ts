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
            type: 'region',
            id: 'head',
            tags: ['source:plutarch', 'myth:isis-osiris', 'figure:horus-set'],
            title: 'Head — Perception, Sight & Lunar Waning/Waxing',
            description:
                'Centers on the conflict over the Eye of Horus, which Plutarch interprets allegorically through the waxing, waning, and eclipse of the moon as well as the clash between order and destructive excess.',
            contains: ['left_eyebrow', 'right_eyebrow']
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['source:plutarch', 'myth:isis-osiris', 'figure:osiris-isis'],
            title: 'Thoracic / Vital Center — Breath, Devotion & Renewal',
            description:
                'Covers the upper chest and vital core where grief, loyalty, and restorative breath converge as Isis searches for Osiris and reassembles his scattered remains.',
            contains: ['heart', 'lungs']
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['source:plutarch', 'myth:isis-osiris', 'figure:harpocrates-set'],
            title: 'Torso & Lower Limbs — Premature Birth & Bodily Vulnerability',
            description:
                'Captures motifs of bodily frailty, dismemberment, and partial or incomplete form in Plutarch’s account—most notably Harpocrates born weak in his lower limbs—mapped onto existing core and limb nodes.',
            contains: ['left_foot', 'right_foot']
        },
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['source:plutarch', 'motif:eye-of-horus', 'symbol:lunar'],
            title: 'Left Brow / Upper Eye Arch — Lunar & Sight Motif',
            description:
                'Anchored to the upper brow/eye zone on the front view to represent the Eye of Horus struck or taken in the struggle with Typhon (Set) and subsequently restored.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['source:plutarch', 'motif:eye-of-horus', 'symbol:lunar'],
            title: 'Right Brow / Upper Eye Arch — Restoration & Vigilance',
            description:
                'Paired with the opposite brow/eye zone on the front view to balance the lunar/vision allegory in Plutarch’s reading of the Horus–Set contest.'
        },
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
