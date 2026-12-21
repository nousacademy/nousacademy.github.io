import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'hekhalot',
    label: 'Hekhalot Literature — Subtle',
    entities: [
        {
            "id": "head",
            "tags": ["hebrew:rosh", "motif:seventh-palace", "motif:crown", "source:hekhalot-rabbati-17"],
            "title": "Rosh — Head Before the Seventh Palace",
            "description": "The head is what arrives. God dwells in seven palaces, chamber within chamber, and at the entrance of each stand eight guardian angels, four to the right of the lintel and four to the left (Hekhalot Rabbati 17). The adept, called a descender to the Merkavah, passes gate by gate presenting seals — elaborate divine names — until the seventh palace, where the guardians rage with drawn bows, lightning from their eyeballs, pans of fire from their nostrils. What the head does there is see, hear, and speak correctly, or be turned back.",
            "type": "region",
            "contains": ["crown", "eyes", "ears", "mouth"]
        },
        {
            "id": "diaphragm",
            "tags": ["hebrew:lev", "hebrew:ruach", "motif:trembling", "motif:hymns", "source:hekhalot-rabbati", "source:maaseh-merkavah"],
            "title": "Lev & Ruach — Heart and Breath in Trembling and Song",
            "description": "The chest registers the ascent before the mind does. At the gate of the seventh palace the Holy Creatures lift their 512 eyes, like bolts of lightning, against the descender: he trembles and shakes, is awestruck and terrified, faints and falls — and the angel Anafiel and the sixty-three guards support him, saying, Do not fear, beloved human being; enter and see the King in His beauty, and you will not be burned (Hekhalot Rabbati). Breath returns as hymn: the corpus is filled with songs the adept recites and songs the angels sing before the Throne (Ma'aseh Merkavah; Hekhalot Rabbati hymns).",
            "type": "region",
            "contains": ["heart", "lungs"]
        },
        {
            "id": "torso",
            "tags": ["hebrew:guf", "motif:descent", "motif:gatekeepers", "motif:shiur-qomah", "source:hekhalot-rabbati-16-17"],
            "title": "Guf — The Body That Descends to the Chariot",
            "description": "The whole body makes the journey the texts paradoxically call a descent: to go down to the Merkavah is to ascend through the palaces. R. Nehunya ben Hakkanah orders the matters of the Merkavah — the descent and the ascent, how to descend, who should descend, how to ascend, who should ascend (Hekhalot Rabbati 16). The body is examined at every gate; at the sixth palace the guardians test whether the descender's deeds match his learning. Hands present the seals, knees give way, feet are set standing again before the Throne.",
            "type": "region",
            "contains": ["hands", "knees", "feet", "shiur_qomah"]
        }
    ]
};
