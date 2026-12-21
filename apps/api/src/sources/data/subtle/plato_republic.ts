import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'plato_republic',
    label: 'Plato — Republic, Ship & City — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['source:plato', 'tradition:plato', 'motif:aristocracy'],
            title: 'Head — Kingship, The True Navigator',
            description:
                'True kingship is rare. One ruler who knows, philosopher-king, true navigator of the ship, reading stars and winds while sailors call him useless. Unchecked, the same single helm swings easily to tyranny, one soul ruling all, knowledge replaced by appetite. Kingship needs aristocracy beside it, the best ruling together under law, to keep the one from tipping. Republic, Statesman, Laws.'
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['source:plato', 'tradition:plato', 'motif:timocracy'],
            title: 'Thoracic — Aristocracy, Rule of Honor',
            description:
                'Aristocracy as balance. True kingship is rare, one who knows, and unchecked it swings to tyranny, same single helm, opposite soul. Aristocracy, the best ruling together under law, and auxiliaries enforcing it, check the one. Spirit in the chest holds the balance, obeying reason above, restraining appetite below, so the ship keeps its navigator and does not become the tyrant\'s.'
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['source:plato', 'tradition:plato', 'motif:oligarchy', 'motif:democracy', 'motif:tyranny'],
            title: 'Lower Body — Oligarchy, Democracy, Tyranny',
            description:
                'Appetite ruling, descending. Oligarchy, rule of wealth, property qualification, rich at the helm. Democracy, rule of freedom, every appetite equal, sailors drunk on the ship stores, pilot chosen by lot and flattery. Tyranny, one appetite enslaving all, the tyrant as wolf, ship seized by a single master.'
        }
    ]
};