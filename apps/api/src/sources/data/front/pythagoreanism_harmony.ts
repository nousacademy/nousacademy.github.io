import type { BodymapDataset } from '../types';

// Converted from the original `title`/`view`/`regions`+`nodes` draft to the
// BodymapDataset shape. The torso region originally also listed organs this
// dataset does not define (gall bladder, spleen, intestines, bladder, kidneys);
// makeSource rejects contains-references to unknown ids, so only defined nodes
// remain.
export const pythagoreanHarmony: BodymapDataset = {
    id: 'pythagoreanism_harmony',
    label: 'Pythagoreanism — Harmonia & Ratio',
    entities: [
        {
            type: 'node',
            id: 'heart',
            tags: ['tradition:pythagoreanism', 'source:philolaus', 'concept:harmonia-ratio'],
            title: 'Heart — Proportional Pulse & Concord',
            description:
                'Represents rhythmic pulse as an embodied analogue to harmonic interval—where steady proportion holds opposing impulses in working order rather than letting one dominate.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['tradition:pythagoreanism', 'source:iamblichus-vp', 'concept:rhythmic-attunement'],
            title: 'Lungs — Measured Breath & Temperament',
            description:
                'Reflects the Pythagorean practice of using rhythmic cadence and regulated habits to steady agitation and maintain internal proportion.'
        },
        {
            type: 'node',
            id: 'stomach',
            tags: [
                'tradition:pythagoreanism',
                'source:aristoxenus',
                'source:iamblichus-vp',
                'motif:katharsis-regimen'
            ],
            title: 'Stomach — Regimen & Measure of Intake',
            description:
                'Tied to Pythagorean dietary discipline and regimen (dietetics and measured intake) used as a practical instrument of bodily order and purification.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['tradition:pythagoreanism', 'source:philolaus', 'motif:limit-unlimited'],
            title: 'Liver — Visceral Flux & Structural Bound',
            description:
                'Stands for deep visceral activity where continuous physiological processes require proportion and constraint to remain ordered.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: [
                'tradition:pythagoreanism',
                'source:aristotle-metaphysics-1-5',
                'systoichia:left-crooked-even'
            ],
            title: 'Left Hand — Left / Even / Divergent Pole',
            description:
                'Paired against the right hand along the Pythagorean systoichia axes (left/right, even/odd, crooked/straight) as a structural contrast rather than a standalone definition.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: [
                'tradition:pythagoreanism',
                'source:aristotle-metaphysics-1-5',
                'systoichia:right-straight-odd'
            ],
            title: 'Right Hand — Right / Odd / Direct Pole',
            description:
                'Paired against the left hand along the Pythagorean systoichia axes (right/left, odd/even, straight/crooked) to complete the structural opposition.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['tradition:pythagoreanism', 'source:aristotle-metaphysics-1-5', 'systoichia:motion'],
            title: 'Left Foot — Motion Pole (Systoichia)',
            description:
                'Maps the motion side of the Pythagorean rest/motion pair onto lower-limb movement and displacement.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['tradition:pythagoreanism', 'source:aristotle-metaphysics-1-5', 'systoichia:rest'],
            title: 'Right Foot — Rest Pole (Systoichia)',
            description:
                'Maps the rest/stability side of the Pythagorean rest/motion pair onto lower-limb support and stillness.'
        }
    ]
};
