import type { BodymapDataset } from '../types';

export const egyptianBookOfTheDead: BodymapDataset = {
    id: 'egyptian_book_of_the_dead',
    label: 'Egyptian Book of the Dead',
    font: 'Noto Sans Egyptian Hieroglyphs',
    entities: [
        // 3 primary regions
        {
            type: 'region',
            id: 'head',
            tags: ['egyptian:tp', 'hieroglyph:d1', 'deity:atum', 'afterlife:akhet'],
            title: 'Tp — Crown of Light, Sight & True Speech',
            description:
                'In Book of the Dead Spell 42 and funerary tradition, the head and its senses are consecrated to deities of light, wisdom, and opening—enabling the deceased to behold the horizon (akhet), hear invocations, and speak words of power.',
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
            tags: ['egyptian:ib', 'hieroglyph:f34', 'judgment:maat', 'soul:ba'],
            title: 'Ib & Haty — Seat of Heart, Memory & Judgment',
            description:
                'The inner chest holds the heart (ib / haty), seat of memory, will, and moral conscience—weighed against the feather of Ma’at in Spell 125 and joined with the mobile ba and vital ka.',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['egyptian:khet', 'hieroglyph:f32', 'deity:osiris', 'rebirth:maa-kheru'],
            title: 'Khet & Iawt — Glorified Body & Stride in the Duat',
            description:
                'Encompasses the torso, internal organs, hands, and feet—preserved and divinized so the justified spirit (maa-kheru) can receive offerings, avoid decay, and walk freely through the underworld.',
            contains: [
                'stomach',
                'liver',
                'gall_bladder',
                'spleen',
                'small_intestine',
                'large_intestine',
                'bladder',
                'left_kidney',
                'right_kidney',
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
            tags: ['egyptian:ib', 'hieroglyph:f34', 'judgment:scale', 'memory:truth'],
            title: 'Ib — Heart Weighed Against Ma’at',
            description:
                'Crucial in Spell 125’s psychostasia: the heart holds one’s deeds and memory, tested against truth/order (Ma’at) rather than betraying the deceased.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['egyptian:taw', 'hieroglyph:p5', 'breath:life', 'soul:ka'],
            title: 'Taw — Breath of Life & Vital Ka',
            description:
                'Sustains the sweet north wind and animating life-force (ka) that keeps the deceased’s spirit vital and responsive.'
        },

        // Head sensory nodes
        {
            type: 'node',
            id: 'left_eye',
            tags: ['egyptian:irt', 'hieroglyph:d10', 'deity:horus', 'symbol:wedjat'],
            title: 'Left Irt — Eye of Horus & Wholeness',
            description:
                'Linked to the lunar/healing Wedjat motif—restoring what was wounded or divided into wholeness and protection.'
        },
        {
            type: 'node',
            id: 'right_eye',
            tags: ['egyptian:irt', 'hieroglyph:d4', 'deity:ra', 'vision:light'],
            title: 'Right Irt — Solar Gaze of Ra',
            description:
                'Associated with solar illumination and clear vision across the day-sky and horizon.'
        },
        {
            type: 'node',
            id: 'left_ear',
            tags: ['egyptian:msdr', 'hieroglyph:f21', 'deity:isis', 'ritual:invocation'],
            title: 'Left Msdr — Ear of Lament & Protection',
            description:
                'Hears protective spells, familial devotion, and calls for aid in the trials of the Duat.'
        },
        {
            type: 'node',
            id: 'right_ear',
            tags: ['egyptian:msdr', 'hieroglyph:f21', 'deity:thoth', 'judgment:hearing'],
            title: 'Right Msdr — Ear Attuned to Wisdom & Ma’at',
            description:
                'Aligned with measured counsel, divine speech, and the accurate recording of truth.'
        },
        {
            type: 'node',
            id: 'left_nostril',
            tags: ['egyptian:fnd', 'hieroglyph:d19', 'breath:north-wind', 'afterlife:sustenance'],
            title: 'Left Fnd — Portal of the Sweet North Wind',
            description:
                'Draws in the cool north breeze of renewal that revives the deceased in the tomb and afterlife.'
        },
        {
            type: 'node',
            id: 'right_nostril',
            tags: ['egyptian:fnd', 'hieroglyph:d19', 'ritual:incense', 'purification:natron'],
            title: 'Right Fnd — Scent of Incense & Sacred Resin',
            description:
                'Receives the purifying fragrance of temple incense and funerary offerings.'
        },
        {
            type: 'node',
            id: 'mouth',
            tags: ['egyptian:r', 'hieroglyph:d21', 'ritual:opening-mouth', 'speech:heka'],
            title: 'R — Mouth of Heka & Offering',
            description:
                'Activated through the Opening of the Mouth rite so the deceased can speak spells (heka), breathe, and partake of funerary sustenance.'
        },
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['egyptian:inh', 'hieroglyph:d4', 'vision:light', 'protection:spell-42'],
            title: 'Left Inh — Brow Over the Eye of Horus',
            description:
                'Frames the eye in funerary spells and spell-lists, guarding sight and wholeness in the afterlife.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['egyptian:inh', 'hieroglyph:d4', 'deity:ra', 'afterlife:akhet'],
            title: 'Right Inh — Brow & Solar Gaze Toward the Horizon',
            description:
                'Paired with the right eye in looking toward the horizon (akhet) and solar light.'
        },

        // Torso visceral & limb nodes
        {
            type: 'node',
            id: 'stomach',
            tags: ['egyptian:khet', 'hieroglyph:f32', 'deity:imsety', 'afterlife:nourishment'],
            title: 'Khet — Vessel of Sustenance & Canopic Care',
            description:
                'Protected so hunger and thirst do not overtake the spirit, supported by eternal bread-and-beer offerings.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['egyptian:mist', 'hieroglyph:f44', 'deity:imsety', 'canopic:guardian'],
            title: 'Mist — Liver Under Imsety’s Guard',
            description:
                'Guarded in canopic tradition by Imsety (one of the four sons of Horus), preserving vital substance and bodily integrity.'
        },
        {
            type: 'node',
            id: 'gall_bladder',
            tags: ['egyptian:khet', 'hieroglyph:f32', 'protection:spell-42', 'afterlife:wholeness'],
            title: 'Inner Viscera — Gallbladder & Bodily Integrity',
            description:
                'Included within the preserved inner viscera of the torso so no part of the deceased’s physical form is lacking in the Duat.'
        },
        {
            type: 'node',
            id: 'spleen',
            tags: ['egyptian:khet', 'hieroglyph:f32', 'protection:spell-42', 'rebirth:maa-kheru'],
            title: 'Inner Viscera — Spleen & Continuity of Form',
            description:
                'Kept whole alongside the internal organs in funerary preservation so the glorified body remains complete for rebirth.'
        },
        {
            type: 'node',
            id: 'small_intestine',
            tags: ['egyptian:mht', 'hieroglyph:f51', 'deity:qebehsenuef', 'canopic:guardian'],
            title: 'Mht — Small Intestine & Upper Canal Care',
            description:
                'Guarded under the protective spheres of the four sons of Horus and Spell 42 so inner channels remain intact in the afterlife.'
        },
        {
            type: 'node',
            id: 'large_intestine',
            tags: ['egyptian:mht', 'hieroglyph:f51', 'deity:qebehsenuef', 'afterlife:sustenance'],
            title: 'Mht — Large Intestine & Lower Canal Care',
            description:
                'Protected in funerary spell-lists and canopic guardianship to preserve bodily completeness across the underworld.'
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