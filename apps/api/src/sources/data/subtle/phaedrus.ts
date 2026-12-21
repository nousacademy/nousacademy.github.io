import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'phaedrus',
    label: 'Plato — Phaedrus & Timaeus — Subtle',
    entities: [
        {
            id: 'head',
            type: 'region',
            tags: ['psyche:intellect', 'ascent:divine', 'source:plato-timaeus', 'source:plato-phaedrus'],
            title: 'Nous — The Charioteer',
            description:
                'Plato locates the rational part of the soul (nous/logistikon) in the head in the Timaeus (69c–72d), setting it above the spirited chest and appetitive belly. The Phaedrus (246a–254e) figures this governing reason as a charioteer whose task is not force but guidance: to see truth, recall the Forms, and direct the soul upward through vision rather than compulsion.',
            contains: ['eyes', 'brain']
        },
        {
            id: 'diaphragm',
            type: 'region',
            tags: ['psyche:thumos', 'force:motion', 'source:plato-timaeus', 'source:plato-phaedrus'],
            title: 'Thumos — The Noble Horse',
            description:
                'Plato’s Timaeus (69c–72d) places the spirited part (thumos) in the chest, separated from the head by the neck and diaphragm, and stations the heart there as its guard. The Phaedrus (246a–254e) figures this noble force as the white horse: powerful, loyal to reason when rightly trained, and the source of courage, righteous anger, and upward momentum.',
            contains: ['heart', 'lungs']
        },
        {
            id: 'torso',
            type: 'region',
            tags: ['psyche:epithumia', 'descent:gravity', 'source:plato-timaeus', 'source:plato-phaedrus'],
            title: 'Epithumia — The Wayward Horse',
            description:
                'In the Timaeus (69c–72d), the appetitive and desiring part (epithumia) is placed below the diaphragm in the belly, around the liver and stomach. The Phaedrus (246a–254e) figures this force as the unruly dark horse, driven by pleasure and hunger; without guidance it pulls the soul downward.',
            contains: ['liver', 'stomach']
        }
    ]
};
