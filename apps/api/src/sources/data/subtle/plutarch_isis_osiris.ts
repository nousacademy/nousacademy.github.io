import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'plutarch_isis_osiris',
    label: 'Plutarch — Isis & Osiris — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['source:plutarch', 'tradition:plutarch-isis-osiris', 'motif:allegory-receptacle'],
            title: 'Head — Isis as Receptacle',
            description:
                'Plutarch reads the myth allegorically, De Iside et Osiride: Isis is matter and receptacle, the nurse who receives form. Placed at the head by altitude, as this atlas\'s mapping, not a tripartite anatomy in the treatise. She is not passive: she yearns for the good, receives it, and brings forth Horus, the cosmos born of form in matter.',
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['source:plutarch', 'tradition:plutarch-isis-osiris', 'motif:allegory-logos'],
            title: 'Thoracic — Osiris as Logos',
            description:
                'Osiris is logos, the ordering principle, dismembered by Typhon and gathered again by Isis. Reason scattered in matter, restored to wholeness. Placed at the chest as the centre that orders, breath and heart carrying the reassembly. Horus, their son, is the ordered world that results, never fully safe from Typhon.',
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['source:plutarch', 'tradition:plutarch-isis-osiris', 'motif:allegory-disorder'],
            title: 'Lower Body — Typhon as Disorder',
            description:
                'Typhon is disorder, the irrational and destructive element in nature and soul. Plutarch does not have him destroyed: he is contained, maimed, and watched, because disorder cannot be wholly removed from the mixed world. Placed low as what resists order and must be governed, not eliminated.',
        }
    ]
};
