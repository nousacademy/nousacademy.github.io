import type { BodymapDataset } from '../types';

export const egyptianBookOfTheDead: BodymapDataset = {
    id: 'egyptian_book_of_the_dead',
    label: 'Egyptian Book of the Dead',
    font: 'Noto Sans Egyptian Hieroglyphs',
    entities: [

        // Diaphragm / chest nodes
        {
            type: 'node',
            id: 'heart',
            tags: ['egyptian:ib', 'hieroglyph:f34', 'judgment:scale', 'memory:truth'],
            title: 'Ib — Heart Weighed Against Ma’at',
            description:
                'Crucial in Spell 125’s psychostasia: the heart holds one’s deeds and memory, tested against truth/order (Ma’at) rather than betraying the deceased.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['egyptian:taw', 'hieroglyph:p5', 'deity:hapy', 'canopic:guardian', 'breath:life'],
            title: 'Taw — Lungs Under Hapy’s Guard & Breath of Life',
            description:
                'Guarded in canopic tradition by Hapy, one of the four sons of Horus, preserving the lungs that sustain the sweet north wind and animating life-force (ka).'
        },


        // Torso visceral & limb nodes
        {
            type: 'node',
            id: 'stomach',
            tags: ['egyptian:khet', 'hieroglyph:f32', 'deity:duamutef', 'canopic:guardian'],
            title: 'Khet — Vessel of Sustenance & Canopic Care',
            description:
                'Guarded in canopic tradition by Duamutef, one of the four sons of Horus, so hunger and thirst do not overtake the spirit; sustained by eternal bread-and-beer offerings.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['egyptian:mist', 'hieroglyph:f44', 'deity:imsety', 'canopic:guardian'],
            title: 'Mist — Liver Under Imsety’s Guard',
            description:
                'Guarded in canopic tradition by Imsety, one of the four sons of Horus, preserving vital substance and bodily integrity.'
        },
        {
            type: 'node',
            id: 'small_intestine',
            tags: ['egyptian:mht', 'hieroglyph:f51', 'deity:qebehsenuef', 'canopic:guardian'],
            title: 'Mht — Small Intestine Under Qebehsenuef’s Guard',
            description:
                'Guarded in canopic tradition by Qebehsenuef, one of the four sons of Horus, so the intestines and inner channels remain intact in the afterlife.'
        },
        {
            type: 'node',
            id: 'large_intestine',
            tags: ['egyptian:mht', 'hieroglyph:f51', 'deity:qebehsenuef', 'canopic:guardian'],
            title: 'Mht — Large Intestine Under Qebehsenuef’s Guard',
            description:
                'Guarded in canopic tradition by Qebehsenuef, one of the four sons of Horus, preserving the lower intestines and bodily completeness across the underworld.'
        },
        {
            type: 'node',
            id: 'bladder',
            tags: ['egyptian:khet', 'hieroglyph:d52', 'purification:libation', 'protection:spell-42'],
            title: 'Inner Viscera — Bladder & Fluid Purification',
            description:
                'Protected under Spell 42 and funerary body-preservation spells in harmony with purification and libation motifs.'
        },
        {
            type: 'node',
            id: 'left_kidney',
            tags: ['egyptian:ggt', 'hieroglyph:f51', 'protection:spell-42', 'afterlife:wholeness'],
            title: 'Left Ggt — Left Kidney & Vital Preservation',
            description:
                'Explicitly named in Book of the Dead Spell 42 and preserved within the body so inner vitality is not lost.'
        },
        {
            type: 'node',
            id: 'right_kidney',
            tags: ['egyptian:ggt', 'hieroglyph:f51', 'protection:spell-42', 'rebirth:maa-kheru'],
            title: 'Right Ggt — Right Kidney & Bodily Completeness',
            description:
                'Paired with the left kidney in Spell 42 to secure full bodily restoration for the justified spirit.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['egyptian:drt', 'hieroglyph:d46', 'ritual:offering', 'deity:ptah'],
            title: 'Right Drt — Hand of Craft & Presentation',
            description:
                'Extends offerings toward the gods and preserves the creative/active power of the hand in Spell 42.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['egyptian:drt', 'hieroglyph:d46', 'ritual:amulet', 'protection:spell-42'],
            title: 'Left Drt — Hand of Amulet & Ward',
            description:
                'Holds protective symbols and secures the integrity of the limbs against adversarial forces.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['egyptian:rd', 'hieroglyph:d58', 'afterlife:reed-fields', 'motion:stride'],
            title: 'Right Rd — Step into the Field of Reeds',
            description:
                'Enables the justified spirit to stride freely across the Field of Reeds (Sekhet-Aaru) without hindrance.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['egyptian:rd', 'hieroglyph:d58', 'afterlife:gates', 'threshold:passage'],
            title: 'Left Rd — Crossing the Gates of the Duat',
            description:
                'Carries the initiate past underworld gates and thresholds by knowing the true names and passwords of their guardians.'
        }
    ]
};