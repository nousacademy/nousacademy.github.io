import type { BodymapDataset } from '../types';

export const orphic: BodymapDataset = {
    id: 'orphic',
    label: 'Orphic Tradition',
    font: 'Greek Polytonic',
    entities: [

        // Diaphragm / chest nodes
        {
            type: 'node',
            id: 'heart',
            tags: ['greek:kardia', 'myth:zagreus', 'rebirth:continuity'],
            title: 'Kardia — Seed of Reconstitution',
            description:
                'The lone organ spared from Titanic consumption; from this intact core the new Dionysus is reborn, symbolizing the unfragmented divine essence preserved within humanity.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['greek:pneuma', 'breath:ether', 'song:hymn'],
            title: 'Pneuma — Breath of Cosmic Ether',
            description:
                'Draws in the surrounding air (aēr) and fiery ether celebrated in the Orphic Hymns, sustaining the voice that chants sacred verses of purification.'
        },


        // Torso & limb nodes
        {
            type: 'node',
            id: 'stomach',
            tags: ['greek:gaster', 'purity:diet', 'nature:titanic'],
            title: 'Gastēr — Crucible of Abstinence',
            description:
                'Directly linked to the Titanic devouring of the bull-calf god; Orphic initiates purify this center through vegetarian abstinence (apochē empsychōn).'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['greek:hepar', 'passion:heat', 'cosmos:earth'],
            title: 'Hēpar — Seat of Earthly Fervor',
            description:
                'Holds the dense, blood-heavy Titanic inheritance that must be tempered rather than indulged.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['greek:cheir', 'ritual:libation', 'cosmos:heaven'],
            title: 'Right Cheir — Hand of Celestial Invocation',
            description:
                'Raised toward starry Ouranos in prayer and libation, affirming the soul’s heavenly lineage.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['greek:cheir', 'ritual:tablet', 'underworld:guide'],
            title: 'Left Cheir — Bearer of the Gold Lamella',
            description:
                'Holds the inscribed funerary gold leaf buried with the initiate to guide the soul through the underworld.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['greek:pous', 'ascent:release', 'cycle:liberation'],
            title: 'Right Pous — Step Out of the Wheel',
            description:
                'Represents stepping off the sorrowful cycle of rebirth onto the sacred path toward Persephone’s realm of the blessed.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['greek:pous', 'descent:threshold', 'underworld:path'],
            title: 'Left Pous — Step Across the Threshold',
            description:
                'Marks the soul’s deliberate passage past the guardians of Hades toward the right-hand spring of Memory.'
        }
    ]
};