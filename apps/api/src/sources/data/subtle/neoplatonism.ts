import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'neoplatonism',
    label: 'Neoplatonism — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['source:plotinus', 'tradition:neoplatonism', 'motif:contemplation'],
            title: 'Head — Nous, Intellect Turned to the One',
            description:
                'Nous, intellect, contemplates the One and holds all forms at once, without discursive step by step reasoning. Plotinus does not locate nous in the head, and the undescended part of soul never leaves it. Placed here by altitude, as this atlas\'s mapping, knowing above.',
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['source:plotinus', 'tradition:neoplatonism', 'motif:mediation'],
            title: 'Thoracic — Psyche, Soul as Mediator',
            description:
                'Psyche receives from nous and gives life and form to body, reasoning discursively, in time, one thing after another. Plotinus reverses the container: soul is not in body, body is in soul, as a net is in the sea. Proodos, procession downward, epistrophe, return upward, meet in the chest, breath and heart.',
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['source:proclus', 'tradition:neoplatonism', 'motif:vehicle'],
            title: 'Lower Body — Ochema, the Soul Vehicle',
            description:
                'The ochema, soul vehicle, is a later Neoplatonist term, Iamblichus and Proclus, not Plotinus. A subtle luminous body, pneuma-like, that carries soul through incarnation and after death, pervading the whole figure rather than sitting below. Placed low as the densest subtle layer, closest to flesh.',
        }
    ]
};
