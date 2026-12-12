import type { BodymapDataset } from '../types';

// Only nodes grounded in Vedic/Upanishadic subtle-axis and
// crown-ascent motifs (e.g., Chandogya Upanishad 8.6.6 upward crown path;
// Maitrayana / Kshurika Upanishad central channel & pranic ascent) are
// defined, and every `contains` entry matches a defined node.
export const vedic: BodymapDataset = {
    id: 'vedic',
    label: 'Vedic & Upanishadic — Central Axis, Crown Ascent & Pranic Conduit',
    entities: [
        {
            type: 'region',
            id: 'posterior_head',
            tags: ['tradition:vedic', 'source:upanishads', 'motif:crown-ascent'],
            title: 'Posterior Skull & Crown — Upward Path of Ascent',
            description:
                'Covers the upper crown and rear cranium aligned with Upanishadic accounts of the upward path rising through the crown of the head (such as Chandogya Upanishad 8.6.6) rather than outward departure routes.',
            contains: ['crown_vertex', 'occiput']
        },
        {
            type: 'region',
            id: 'spinal_axis',
            tags: ['tradition:vedic', 'source:upanishads', 'channel:sushumna-axis'],
            title: 'Spinal & Axial Column — Central Vertical Conduit',
            description:
                'Tracks the vertical axis along the back serving as the central channel along which prana and meditative focus ascend upward toward the head in Upanishadic/Yogic continuity (e.g., Maitrayana & Kshurika Upanishads).',
            contains: ['thoracic_spine', 'lumbar_spine', 'sacrum_coccyx']
        },
        {
            type: 'node',
            id: 'crown_vertex',
            tags: ['tradition:vedic', 'source:chandogya-upanishad', 'motif:immortality-path'],
            title: 'Crown Vertex — Summit of the Ascending Channel',
            description:
                'Marks the apex of the head where the upward-leading channel exits toward liberation/immortality in the Upanishadic model.'
        },
        {
            type: 'node',
            id: 'occiput',
            tags: ['tradition:vedic', 'source:upanishads', 'motif:upper-axial-gate'],
            title: 'Occipital Base — Upper Cranial Axial Junction',
            description:
                'Marks the rear base of the skull along the upper vertical line connecting the dorsal column with the cranial vault.'
        },
        {
            type: 'node',
            id: 'thoracic_spine',
            tags: ['tradition:vedic', 'source:kshurika-upanishad', 'motif:central-axis'],
            title: 'Mid-Axial Column — Central Conduit Segment',
            description:
                'Represents the mid-dorsal segment along the vertical central axis mediating upward pranic movement.'
        },
        {
            type: 'node',
            id: 'lumbar_spine',
            tags: ['tradition:vedic', 'source:upanishads', 'motif:lower-axial-conduit'],
            title: 'Lower Axial Column — Lower Vertical Conduit Segment',
            description:
                'Represents the lower lumbar segment along the vertical axis supporting upward pranic ascent.'
        },
        {
            type: 'node',
            id: 'sacrum_coccyx',
            tags: ['tradition:vedic', 'source:upanishads', 'motif:root-of-axis'],
            title: 'Sacral Base — Lower Root of the Vertical Axis',
            description:
                'Marks the lower axial base at the sacrum/coccyx anchoring the bottom of the vertical column.'
        }
    ]
};