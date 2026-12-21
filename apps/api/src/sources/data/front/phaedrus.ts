import { BodymapDataset } from "../types";

export const phaedrus: BodymapDataset = {
    id: 'phaedrus',
    label: 'Plato — Phaedrus & Timaeus',
    entities: [
    {
        id: 'heart',
        type: 'node',
        tags: ['thumos:courage', 'alignment:obedience', 'source:plato-timaeus'],
        title: 'Courage — The Ally of Reason',
        description:
            'In the Timaeus (69c–72d, esp. 70a–c), the heart is placed in the chest as the guard and ally of reason, kindling spirited courage. When aligned with reason, it restrains appetite and lends force to ascent; when misaligned, it becomes rage or ambition divorced from truth.'
    },
    {
        id: 'lungs',
        type: 'node',
        tags: ['breath:motion', 'speech:rhythm', 'source:plato-timaeus', 'source:plato-phaedrus'],
        title: 'Breath — Vehicle of Logos',
        description:
            'In the Timaeus (69c–72d, esp. 70c–d), the lungs are set around the heart as a soft, cooling buffer to temper its heat. The Phaedrus treats living speech (logos) as animated by breath — true rhetoric must be alive, adapted to the soul it addresses.'
    },
    {
        id: 'liver',
        type: 'node',
        tags: ['desire:image', 'mirror:illusion', 'source:plato-timaeus'],
        title: 'Imagination — The Mirror of Appetite',
        description:
            'In the Timaeus (69c–72d, esp. 71b–d), the liver is given to the appetitive part as a mirror that receives impressions and produces images and prophetic dreams. It is where desire forms fantasies that can either be guided upward by beauty or distort perception through appetite.'
    },
    {
        id: 'stomach',
        type: 'node',
        tags: ['appetite:weight', 'pleasure:gravity', 'source:plato-timaeus', 'source:plato-phaedrus'],
        title: 'Appetite — The Pull of the Earth',
        description:
            'In the Timaeus (69c–72d, esp. 70d–71a), the belly and stomach house the appetitive part, the pull of hunger and pleasure that must be governed by reason. The Phaedrus figures this same force as the dark horse: not evil in itself, but dangerous if it overpowers the soul’s ascent.'
    }


]
};
