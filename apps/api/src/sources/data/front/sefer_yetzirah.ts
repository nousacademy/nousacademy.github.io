import type { BodymapDataset } from '../types';

export const seferYetzirah: BodymapDataset = {
    id: 'sefer_yetzirah',
    label: 'Sefer Yetzirah',
    font: 'Proto-Canaanite',
    entities: [

        // Seven doubles live in data/head/sefer_yetzirah.ts (head view).

        // 12 elementals
        {
            type: 'node',
            id: 'liver',
            tags: ['value:70', 'glyph:eye', 'zodiac:capricorn', 'twelve:elementals'],
            title: 'Ayin — Liver',
            description:
                'Ayin signifies the eye — not as free vision, but as perception shaped by weight and endurance. Associated with the liver, Ayin governs the capacity to bear, store, and govern substance over time. Under Capricorn, the liver becomes the seat of judgment and restraint, where impressions are held, assessed, and integrated into lasting form. What is seen through Ayin is not fleeting; it is weighed, retained, and carried.'
        },
        {
            type: 'node',
            id: 'gall_bladder',
            tags: ['value:30', 'glyph:ox-goad', 'zodiac:libra', 'twelve:elementals'],
            title: 'Lamed — Gallbladder',
            description:
                'Lamed signifies direction, impetus, and the act of guidance. Associated with the gallbladder, it governs discernment and decisive separation. Where the liver bears and stores weight, the gallbladder responds by cutting, directing, and clarifying. Under Libra, it mediates judgment and balance, determining when action must be taken and when restraint is required. The gallbladder thus converts stored substance into directed movement.'
        },
        {
            type: 'node',
            id: 'right_kidney',
            tags: ['value:6', 'glyph:hook', 'zodiac:taurus', 'twelve:elementals'],
            title: 'Vav — Right Kidney',
            description:
                'Vav signifies connection, fastening, and continuity. Associated with the right kidney, it governs counsel rooted in stability and preservation. The kidney weighs impulse against endurance, binding action to consequence. Under Taurus, Vav anchors judgment in sustained value, ensuring that decisions are joined to what can be borne over time. The right kidney thus serves as a silent advisor, linking perception and will to the demands of continuity.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['value:8', 'glyph:enclosure', 'zodiac:cancer', 'twelve:elementals'],
            title: 'Chet — Right Hand',
            description:
                'Chet signifies enclosure, boundary, and protected action. Associated with the right hand, it governs deliberate doing within limits. Action here is not impulsive force but contained execution, shaped by awareness of consequence. Under Cancer, the right hand acts to preserve, defend, and sustain what has been judged worthy. It extends will into the world while maintaining protective boundaries around what is held.'
        },
        {
            type: 'node',
            id: 'small_intestine',
            tags: ['value:50', 'glyph:fish', 'zodiac:scorpio', 'twelve:elementals'],
            title: 'Nun — Small Intestine',
            description:
                'Nun signifies continuation through division, symbolized by the fish. Associated with the small intestine, it governs the unseen sorting that allows life to persist within constant flow. As the fish survives by filtering its environment from within, the small intestine extracts what sustains life while releasing what cannot be retained. Under Scorpio, this work is hidden, precise, and essential to survival.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['value:5', 'glyph:window', 'zodiac:aries', 'twelve:elementals'],
            title: 'He — Right Foot',
            description:
                'He signifies opening, emergence, and outward revelation. Associated with the right foot, it governs initiation into movement — the first step that carries intention into the world. Under Aries, the right foot embodies decisive advance, breaking inertia and establishing direction. Movement here is not wandering but declaration: an opening through which will enters action.'
        },
        {
            type: 'node',
            id: 'stomach',
            tags: ['value:60', 'glyph:support', 'zodiac:sagittarius', 'twelve:elementals'],
            title: 'Samekh — Stomach',
            description:
                'Samekh signifies support, holding, and sustained containment. Associated with the stomach, it governs the capacity to receive substance without immediate division or judgment. Under Sagittarius, the stomach stabilizes intake so that nourishment can be borne and oriented before refinement begins. Samekh does not transform; it upholds. By supporting what enters, the stomach preserves continuity and prevents collapse, allowing subsequent processes to act with clarity.'
        },
        {
            type: 'node',
            id: 'spleen',
            tags: ['value:100', 'glyph:monkey', 'zodiac:pisces', 'twelve:elementals'],
            title: 'Qof — Spleen',
            description:
                'Qof signifies imitation, reflection, and the persistence of form after intention has faded. Symbolized by the monkey, it governs the repetition and regulation that occur when structure loosens. Associated with the spleen, Qof moderates residue and excess, recycling what remains when decisive action has passed. Under Pisces, this function is diffuse and adaptive, preserving continuity through mimicry and adjustment rather than command. Qof does not originate order; it sustains the system when order dissolves.'
        },
        {
            type: 'node',
            id: 'left_kidney',
            tags: ['value:9', 'glyph:wheel with mark', 'zodiac:leo', 'twelve:elementals'],
            title: 'Tet — Left Kidney',
            description:
                'Tet signifies contained circulation — motion held within a marked boundary. Often depicted as a wheel with a central sign, it represents energy that turns inward rather than dispersing outward. Associated with the left kidney, Tet governs counsel through internal pressure and continual reassessment. Under Leo, this circulation concerns confidence, strength, and readiness. The left kidney advises not by restraint alone, but by monitoring whether inner vitality can continue to turn without rupture.'
        },
        {
            type: 'node',
            id: 'large_intestine',
            tags: ['value:90', 'glyph:hook', 'zodiac:aquarius', 'twelve:elementals'],
            title: 'Tsadi — Large Intestine',
            description:
                'Tsadi signifies drawing forth, rectification, and the final extraction of value. Associated with the large intestine, it governs the completion of separation through release. Where the small intestine divides in order to continue life, the large intestine gathers what remains and determines what must exit the system. Under Aquarius, this function is collective and corrective, restoring balance by removing excess. Tsadi does not refine; it resolves, ensuring that what no longer serves is released without distortion.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['value:10', 'glyph:hand / point', 'zodiac:virgo', 'twelve:elementals'],
            title: 'Yod — Left Hand',
            description:
                'Yod signifies the point of origin — the smallest mark from which form emerges. Associated with the left hand, it governs precise adjustment, fine control, and corrective action. Where the right hand enacts contained force, the left hand refines and recalibrates. Under Virgo, this function is analytical and exacting, applying minimal movement to achieve maximum alignment. The left hand does not assert; it perfects.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['value:7', 'glyph:blade', 'zodiac:gemini', 'twelve:elementals'],
            title: 'Zayin — Left Foot',
            description:
                'Zayin signifies the tool or blade — the capacity to adjust movement through precision rather than force. Associated with the left foot, it governs modulation of motion: balance, redirection, and responsiveness while in transit. Where the right foot initiates advance, the left foot corrects and adapts. Under Gemini, this function is agile and relational, allowing movement to respond intelligently to changing conditions rather than proceeding blindly.'
        }
    ]
};
