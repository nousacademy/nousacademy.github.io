import type { BodymapDataset } from '../types';

export const eleusinian: BodymapDataset = {
    id: 'eleusinian',
    label: 'Eleusinian Mysteries',
    font: 'Greek Polytonic',
    entities: [
        // 3 primary regions
        {
            type: 'region',
            id: 'head',
            tags: ['greek:epopteia', 'vision:revelation', 'silence:arrheton'],
            title: 'Kephalē & Epopteia — Crown of Vision & Sacred Silence',
            description:
                'The culmination of the Greater Mysteries in the Telesterion: moving from blindfolded wandering in darkness (myēsis) to sudden, luminous beholding (epopteia), sealed by the vow of unspeakable secrecy (arrhēton).',
            contains: [
                'left_eye',
                'right_eye',
                'left_ear',
                'right_ear',
                'left_nostril',
                'right_nostril',
                'mouth'
            ]
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['greek:phrenes', 'emotion:awe', 'rite:dromena'],
            title: 'Phrenes & Kardia — Seat of Terror, Awe & Wonder',
            description:
                'As Plutarch describes the soul at initiation, the chest and midriff endure trembling, disorientation, and sacred dread (phrikē) before opening into calm, illuminated wonder.',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['greek:nesteia', 'libation:kykeon', 'earth:seed'],
            title: 'Gastēr & Sōma — Fasting, Kykeōn & Earthly Renewal',
            description:
                'Embodies Demeter’s mourning and renewal: ritual fasting (nēsteia), breaking the fast with the barley-and-pennyroyal kykeōn, and walking the Sacred Way from Athens to Eleusis.',
            contains: [
                'stomach',
                'liver',
                'left_hand',
                'right_hand',
                'left_foot',
                'right_foot'
            ]
        },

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

        // Head sensory nodes
        {
            type: 'node',
            id: 'left_eye',
            tags: ['greek:ophthalmos', 'vision:darkness', 'descent:underworld'],
            title: 'Left Ophthalmos — Eye of Veiled Wandering',
            description:
                'Governs the initial stage of myēsis ("closing the eyes"): groping through shadow and grieving alongside Demeter’s torch-lit search.'
        },
        {
            type: 'node',
            id: 'right_eye',
            tags: ['greek:ophthalmos', 'vision:deiknymena', 'symbol:wheat-ear'],
            title: 'Right Ophthalmos — Eye of the Revealed Ear of Grain',
            description:
                'Beholds the deiknymena ("things shown") in sudden firelight—culminating in the silent display of a harvested ear of wheat as emblem of life rising from death.'
        },
        {
            type: 'node',
            id: 'left_ear',
            tags: ['greek:ouas', 'speech:legomena', 'rite:password'],
            title: 'Left Ouas — Ear to the Legomena',
            description:
                'Receives the sacred formulas and liturgical utterances (legomena) spoken by the Hierophant ("one who reveals sacred things").'
        },
        {
            type: 'node',
            id: 'right_ear',
            tags: ['greek:ouas', 'sound:gong', 'myth:kore'],
            title: 'Right Ouas — Ear to the Bronze Gong & Persephone’s Call',
            description:
                'Hears the resonant bronze gong (ēcheion) struck by the Hierophant at the moment Kore is summoned back from the underworld.'
        },
        {
            type: 'node',
            id: 'left_nostril',
            tags: ['greek:rhines', 'purification:sea', 'scent:smoke'],
            title: 'Left Rhis — Scent of Salt Sea & Torch Smoke',
            description:
                'Marks ritual cleansing in the sea ("Halade mystai!" — "To the sea, initiates!") and the resinous smoke of nocturnal torches.'
        },
        {
            type: 'node',
            id: 'right_nostril',
            tags: ['greek:rhines', 'earth:pennyroyal', 'nature:harvest'],
            title: 'Right Rhis — Aroma of Glechōn & Threshing Floor',
            description:
                'Draws in the sharp fragrance of pennyroyal (glēchōn), barley, and Demeter’s ripened harvest on the Rarian plain.'
        },
        {
            type: 'node',
            id: 'mouth',
            tags: ['greek:stoma', 'silence:key', 'speech:synthema'],
            title: 'Stoma — Sealed by the Golden Key of Silence',
            description:
                'Recites the initiation synthema ("I fasted, I drank the kykeōn...") and then remains sealed under the proverbial "golden key on the tongue" of the Eumolpidae.'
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