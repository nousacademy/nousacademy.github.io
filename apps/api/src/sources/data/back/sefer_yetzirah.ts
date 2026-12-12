import type { BodymapDataset } from '../types';

// Only structural/axial groupings grounded in Sefer
// Yetzirah (Three Mothers vertical axis & bilateral/paired groupings) are
// defined, and every `contains` entry matches a defined node.
export const seferYetzirahBackDataset: BodymapDataset = {
    id: 'sefer_yetzirah',
    label: 'Sefer Yetzirah — Vertical Axis & Bilateral Correspondences',
    entities: [
        {
            type: 'region',
            id: 'posterior_head',
            tags: ['tradition:kabbalah', 'source:sefer-yetzirah', 'group:three-mothers'],
            title: 'Posterior Skull & Crown — Upper Pole of the Vertical Axis',
            description:
                'Covers the upper crown and rear skull aligned with the upper pole of the vertical triad in Sefer Yetzirah (head/chest/belly and air/fire/water correspondences), framing the head as the summit of bodily ordering.',
            contains: ['crown_vertex', 'occiput']
        },
        {
            type: 'region',
            id: 'spinal_axis',
            tags: ['tradition:kabbalah', 'source:sefer-yetzirah', 'motif:central-pole'],
            title: 'Axial Column & Sacrum — Vertical Spine Between Upper & Lower Poles',
            description:
                'Tracks the vertical midline along the back as a structural axis connecting the upper cranial pole with the lower base, mirroring Sefer Yetzirah’s structural pairing of opposite poles and axial balance.',
            contains: ['thoracic_spine', 'lumbar_spine', 'sacrum_coccyx']
        },
        {
            type: 'region',
            id: 'posterior_trunk_limbs',
            tags: ['tradition:kabbalah', 'source:sefer-yetzirah', 'group:paired-correspondences'],
            title: 'Scapulae & Dorsal Hands — Bilateral Paired Correspondences',
            description:
                'Covers the paired shoulder blades and backs of the hands in A-pose, reflecting left/right paired correspondences in Sefer Yetzirah’s scheme of seven doubles and twelve simples.',
            contains: ['left_scapula', 'right_scapula', 'left_dorsal_hand', 'right_dorsal_hand']
        },
        {
            type: 'node',
            id: 'crown_vertex',
            tags: ['tradition:kabbalah', 'source:sefer-yetzirah', 'motif:upper-axis'],
            title: 'Crown Vertex — Summit of the Bodily Triad',
            description:
                'Marks the highest point of the head along the vertical axis, anchoring the upper pole of the body’s structural ordering.'
        },
        {
            type: 'node',
            id: 'occiput',
            tags: ['tradition:kabbalah', 'source:sefer-yetzirah', 'motif:cranial-junction'],
            title: 'Occipital Base — Upper Axial Transition',
            description:
                'Marks the posterior base of the skull where the cranial vault meets the vertical column.'
        },
        {
            type: 'node',
            id: 'thoracic_spine',
            tags: ['tradition:kabbalah', 'source:sefer-yetzirah', 'motif:mid-axis'],
            title: 'Mid-Axial Column — Intermediate Vertical Link',
            description:
                'Represents the mid-dorsal column along the vertical axis mediating between upper and lower bodily zones.'
        },
        {
            type: 'node',
            id: 'lumbar_spine',
            tags: ['tradition:kabbalah', 'source:sefer-yetzirah', 'motif:lower-midline'],
            title: 'Lower Axial Column — Lower Vertical Segment',
            description:
                'Represents the lower lumbar column along the vertical axis leading toward the base of the torso.'
        },
        {
            type: 'node',
            id: 'sacrum_coccyx',
            tags: ['tradition:kabbalah', 'source:sefer-yetzirah', 'motif:base-pole'],
            title: 'Sacral Base — Lower Axial Termination',
            description:
                'Marks the lower base of the vertical column at the sacrum and coccyx.'
        },
        {
            type: 'node',
            id: 'left_scapula',
            tags: ['tradition:kabbalah', 'source:sefer-yetzirah', 'motif:left-pole'],
            title: 'Left Scapula — Left Upper-Back Pole',
            description:
                'Represents the left shoulder blade as a left-side structural counterpart in paired bilateral correspondences.'
        },
        {
            type: 'node',
            id: 'right_scapula',
            tags: ['tradition:kabbalah', 'source:sefer-yetzirah', 'motif:right-pole'],
            title: 'Right Scapula — Right Upper-Back Pole',
            description:
                'Represents the right shoulder blade as the right-side counterpart paired with the left scapula.'
        },
        {
            type: 'node',
            id: 'left_dorsal_hand',
            tags: ['tradition:kabbalah', 'source:sefer-yetzirah', 'motif:left-limb-pole'],
            title: 'Left Dorsal Hand — Left Hand Counterpart',
            description:
                'Represents the back of the left hand in the A-pose back view as a left-side extremity counterpart.'
        },
        {
            type: 'node',
            id: 'right_dorsal_hand',
            tags: ['tradition:kabbalah', 'source:sefer-yetzirah', 'motif:right-limb-pole'],
            title: 'Right Dorsal Hand — Right Hand Counterpart',
            description:
                'Represents the back of the right hand in the A-pose back view as a right-side extremity counterpart.'
        }
    ]
};