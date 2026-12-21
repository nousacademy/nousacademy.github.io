import type { BodymapDataset } from '../types';

export const eleusinian: BodymapDataset = {
    id: 'eleusinian',
    label: 'Eleusinian Mysteries',
    font: 'Greek Polytonic',
    entities: [

        // Diaphragm / chest nodes
        {
            type: 'node',
            id: 'heart',
            tags: ['greek:kardia', 'emotion:phrike', 'rebirth:hope'],
            title: 'Kardia — Heart of Sacred Dread & Consolation',
            description:
                'Passes through the shivering awe (phrikē) of Persephone’s descent into the blessed assurance ("good hopes," agathai elpides) promised to initiates in life and death.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['greek:pneuma', 'speech:iacchus', 'breath:calm'],
            title: 'Pneuma — Breath of the Iacchus Chant',
            description:
                'Carries the communal invocation "Iacch’, ō Iacche!" along the procession, settling into hushed stillness inside the darkened Telesterion.'
        },


        // Torso & limb nodes
        {
            type: 'node',
            id: 'stomach',
            tags: ['greek:gaster', 'rite:nesteia', 'libation:kykeon'],
            title: 'Gastēr — Crucible of Fast & Kykeōn',
            description:
                'Re-enacts Demeter’s nine-day fast in the Homeric Hymn, broken by drinking the sacred barley-water-pennyroyal potion (kykeōn).'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['greek:hepar', 'earth:womb', 'cycle:seed'],
            title: 'Hēpar — Seat of Chthonic Kinship',
            description:
                'Anchors the initiate in the cyclical mystery of seed buried in dark earth to bring forth nourishment and renewal.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['greek:cheir', 'ritual:kernos', 'rite:synthema'],
            title: 'Right Cheir — Hand of the Sacred Basket (Kistē)',
            description:
                'Performs the ritual handling recorded in the synthema: taking from the sacred chest (kistē), working, and placing into the basket (kalathos).'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['greek:cheir', 'ritual:torch', 'purification:water'],
            title: 'Left Cheir — Bearer of the Mystēs Torch & Staff',
            description:
                'Carries the myrtle-bound pilgrim staff (bakchos) and pine torch through the night procession to Eleusis.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['greek:pous', 'procession:hiera-hodos', 'ascent:telesterion'],
            title: 'Right Pous — Step Along the Sacred Way',
            description:
                'Treads the fourteen-mile Sacred Way (Hiera Hodos) from the Kerameikos in Athens to the sanctuary gates of Eleusis.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['greek:pous', 'ritual:gephyrismos', 'descent:threshold'],
            title: 'Left Pous — Crossing the Bridge of Gephyrismos',
            description:
                'Crosses the Cephisus bridge where veiled jesters mock pilgrims (gephyrismos), stripping away civic pride before entering the sacred precinct.'
        }
    ]
};