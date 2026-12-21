import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'egyptian_book_of_the_dead',
    label: 'Egyptian Book of the Dead — Head',
    entities: [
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
            tags: ['egyptian:inh', 'hieroglyph:d13', 'vision:light', 'protection:spell-42'],
            title: 'Left Inh — Brow Over the Eye of Horus',
            description:
                'Frames the eye in funerary spells and spell-lists, guarding sight and wholeness in the afterlife.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['egyptian:inh', 'hieroglyph:d13', 'deity:ra', 'afterlife:akhet'],
            title: 'Right Inh — Brow & Solar Gaze Toward the Horizon',
            description:
                'Paired with the right eye in looking toward the horizon (akhet) and solar light.'
        }
    ]
};
