import type { BodymapDataset } from '../types';

export const homerOdyssey: BodymapDataset = {
    id: 'homer_odyssey',
    label: 'Homer — The Odyssey',
    font: 'Archaic Greek',
    entities: [

        // Diaphragm / Chest nodes
        {
            type: 'node',
            id: 'heart',
            tags: ['greek:kradie', 'thumos:endurance', 'passion:restraint'],
            title: 'Kradiē / Ētor — Heart of Endurance',
            description:
                'Kradiē governs steadfast courage and fierce restraint—famously addressed aloud by Odysseus as his heart "barks" within him against the suitors. Ētor marks the vital core that melts under grief or exhaustion.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['greek:psyche', 'breath:vital-force', 'thumos:counsel'],
            title: 'Thumos & Psychē — Breath-Spirit & Shade',
            description:
                'Houses the warm, turbulent breath-soul (thumos) of emotion and inner dialogue, alongside psychē—the animating breath that exits through the mouth or a wound at death to become a strengthless phantom in Hades.'
        },


        // Torso & limb nodes
        {
            type: 'node',
            id: 'stomach',
            tags: ['greek:gaster', 'appetite:hunger', 'necessity:wandering'],
            title: 'Gastēr — The Tyrannical Belly',
            description:
                'Personified by Odysseus as an unrelenting master that drives mortals to toil, sail, and endure humiliation regardless of grief.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['greek:hepar', 'passion:desire', 'torment:hubris'],
            title: 'Hēpar — Seat of Deep Desire & Torment',
            description:
                'Viewed as a vital seat of raw passion and life-blood; in the Underworld (Book 11), vultures endlessly tear at the liver of Tityos as punishment for hubris.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['greek:cheir', 'faculty:craft', 'strength:bow'],
            title: 'Right Cheir — Hand of Mastery & the Bow',
            description:
                'Executes skilled craftsmanship (building the raft and marriage bed) and strings the great bow of Eurytus with effortless precision.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['greek:cheir', 'faculty:defense', 'ritual:supplication'],
            title: 'Left Cheir — Hand of Defense & Supplication',
            description:
                'Steadies the shield in battle and reaches out in ritual supplication to touch the chin or knees of a host.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['greek:gounata', 'vitality:strength', 'motion:advance'],
            title: 'Right Gony & Pous — Hinge of Mortal Strength',
            description:
                'In Homeric physiology, the knees and legs hold a person’s vital force; terror or shock immediately "loosens the knees" (lyto gounata).'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['greek:gounata', 'ritual:supplication', 'vitality:endurance'],
            title: 'Left Gony & Pous — Altar of Supplication',
            description:
                'Clasped by suppliants (such as Odysseus before Arete and Nausicaa) to invoke sacred protection and guest-friendship (xenia).'
        }
    ]
};