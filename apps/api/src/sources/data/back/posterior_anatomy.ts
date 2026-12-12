import type { BodymapDataset } from '../types';

// Scaffold for the back view. Titles, descriptions and tags are placeholders;
// replace them with the real content. Entity ids must match the CSS classes on
// the hit shapes in apps/web/static/svg/human-body-back.svg.
export const posteriorAnatomy: BodymapDataset = {
    id: 'posterior_anatomy',
    label: 'Posterior Anatomy',
    entities: [
        {
            type: 'region',
            id: 'posterior_head',
            tags: [],
            title: 'Posterior Head (TODO)',
            description: 'TODO: describe the posterior head region.',
            contains: ['crown_vertex', 'occiput']
        },
        {
            type: 'region',
            id: 'spinal_axis',
            tags: [],
            title: 'Spinal Axis (TODO)',
            description: 'TODO: describe the spinal axis region.',
            contains: [
                'cervical_nape',
                'thoracic_spine',
                'lumbar_spine',
                'sacrum_coccyx',
                'left_scapula',
                'right_scapula'
            ]
        },
        {
            type: 'region',
            id: 'posterior_trunk_limbs',
            tags: [],
            title: 'Posterior Trunk & Limbs (TODO)',
            description: 'TODO: describe the posterior trunk and limbs region.',
            contains: [
                'left_dorsal_hand',
                'right_dorsal_hand',
                'left_heel_sole',
                'right_heel_sole'
            ]
        },
        {
            type: 'node',
            id: 'crown_vertex',
            tags: [],
            title: 'Crown Vertex (TODO)',
            description: 'TODO: add description.'
        },
        {
            type: 'node',
            id: 'occiput',
            tags: [],
            title: 'Occiput (TODO)',
            description: 'TODO: add description.'
        },
        {
            type: 'node',
            id: 'cervical_nape',
            tags: [],
            title: 'Cervical Nape (TODO)',
            description: 'TODO: add description.'
        },
        {
            type: 'node',
            id: 'thoracic_spine',
            tags: [],
            title: 'Thoracic Spine (TODO)',
            description: 'TODO: add description.'
        },
        {
            type: 'node',
            id: 'lumbar_spine',
            tags: [],
            title: 'Lumbar Spine (TODO)',
            description: 'TODO: add description.'
        },
        {
            type: 'node',
            id: 'sacrum_coccyx',
            tags: [],
            title: 'Sacrum & Coccyx (TODO)',
            description: 'TODO: add description.'
        },
        {
            type: 'node',
            id: 'left_scapula',
            tags: [],
            title: 'Left Scapula (TODO)',
            description: 'TODO: add description.'
        },
        {
            type: 'node',
            id: 'right_scapula',
            tags: [],
            title: 'Right Scapula (TODO)',
            description: 'TODO: add description.'
        },
        {
            type: 'node',
            id: 'left_dorsal_hand',
            tags: [],
            title: 'Left Dorsal Hand (TODO)',
            description: 'TODO: add description.'
        },
        {
            type: 'node',
            id: 'right_dorsal_hand',
            tags: [],
            title: 'Right Dorsal Hand (TODO)',
            description: 'TODO: add description.'
        },
        {
            type: 'node',
            id: 'left_heel_sole',
            tags: [],
            title: 'Left Heel / Sole (TODO)',
            description: 'TODO: add description.'
        },
        {
            type: 'node',
            id: 'right_heel_sole',
            tags: [],
            title: 'Right Heel / Sole (TODO)',
            description: 'TODO: add description.'
        }
    ]
};
