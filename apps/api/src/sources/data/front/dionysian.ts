import type { BodymapDataset } from '../types';

export const dionysian: BodymapDataset = {
    id: 'dionysian',
    label: 'Dionysian Tradition',
    font: 'Greek Polytonic',
    entities: [

        // Diaphragm / chest nodes
        {
            type: 'node',
            id: 'heart',
            tags: ['greek:kardia', 'rhythm:tympanon', 'passion:ecstasy'],
            title: 'Kardia — Pulse of the Tympanon',
            description:
                'Entrains to the heavy frame-drum (tympanon) and castanets (krotala), driving the somatic pulse from guarded stillness into communal fervor.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['greek:pneuma', 'speech:euoi', 'song:chorus'],
            title: 'Pneuma — Breath of the Bacchic Cry',
            description:
                'Channels rhythmic inhalation and vocal release—from the ecstatic ritual shout (euoi) to the tragic and comic chorus.'
        },


        // Torso & limb nodes
        {
            type: 'node',
            id: 'stomach',
            tags: ['greek:gaster', 'libation:symposium', 'measure:temperance'],
            title: 'Gastēr — Vessel of the Mixed Krater',
            description:
                'Governs the threshold between sacred festivity and excess—honoring the Greek symposium custom of mixing wine with water to elevate rather than destroy reason.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['greek:hepar', 'passion:vitality', 'release:inhibition'],
            title: 'Hēpar — Seat of Warmth & Unbound Life',
            description:
                'Kindled by wine and dance, softening rigid fear and melancholy into bold, generous vitality.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['greek:cheir', 'ritual:thyrsus', 'nature:spring'],
            title: 'Right Cheir — Wielder of the Thyrsus',
            description:
                'Carries the fennel-wand tipped with ivy and pine-cone—striking rock to bring forth water or wine and marking sacred space.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['greek:cheir', 'ritual:kantharos', 'libation:offering'],
            title: 'Left Cheir — Bearer of the Kantharos',
            description:
                'Holds the two-handled drinking cup (kantharos) raised in toast and poured onto the earth for the god.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['greek:pous', 'motion:choreia', 'rhythm:step'],
            title: 'Right Pous — Step of the Dithyrambic Circle',
            description:
                'Leads the circular choral dance around the altar (thymelē), binding individual motion into collective rhythm.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['greek:pous', 'motion:oreibasia', 'release:ekstasis'],
            title: 'Left Pous — Stride of the Mountain-Roamers',
            description:
                'Carries the barefoot initiate up rugged slopes during nocturnal winter festivals (oreibasia), stepping outside domestic walls into ekstasis.'
        }
    ]
};