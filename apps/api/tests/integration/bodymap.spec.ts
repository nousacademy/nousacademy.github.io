import { describe, it, expect } from 'vitest';
import { get } from '../test-utils/http';
import { expectErrorShape } from '../test-utils/helpers';

describe('Bodymap API (integration)', () => {
    it('GET /api/health returns ok', async () => {
        const { res, json, text } = await get('/api/health');

        expect(res.status).toBe(200);
        expect(json ?? text).toBeTruthy();
        // tolerate either {ok:true} or something similar
        if (json) {
            expect(json).toHaveProperty('ok');
            expect(json.ok).toBe(true);
        }
    });

    it('GET /api/v1/bodymap missing source => 400 missing_param', async () => {
        const { res, json } = await get('/api/v1/bodymap');

        expect(res.status).toBe(400);
        expectErrorShape(json);
        expect(json.error.code).toBe('missing_param');
        expect(json.error.param).toBe('source');
    });

    it('GET /api/v1/bodymap invalid source => 400 invalid_param', async () => {
        const { res, json } = await get('/api/v1/bodymap?source=__nope__');

        expect(res.status).toBe(400);
        expectErrorShape(json);
        expect(json.error.code).toBe('invalid_param');
        expect(json.error.param).toBe('source');
        // allowed list should be present
        expect(Array.isArray(json.error.allowed)).toBe(true);
    });

    it('GET /api/v1/bodymap invalid region => 400 invalid_param', async () => {
        const { res, json } = await get('/api/v1/bodymap?source=sefer_yetzirah&region=side');

        expect(res.status).toBe(400);
        expectErrorShape(json);
        expect(json.error.code).toBe('invalid_param');
        expect(json.error.param).toBe('region');
        expect(json.error.allowed).toEqual(['front', 'back', 'head', 'subtle']);
    });

    it('Wrong route under /bodymap without source => 400 missing_param (source required)', async () => {
        const { res, json } = await get('/api/v1/bodymap/entity/liver');

        expect(res.status).toBe(400);
        expectErrorShape(json);
        expect(json.error.code).toBe('missing_param');
        expect(json.error.param).toBe('source');
    });

    it('GET /api/v1/bodymap (sefer_yetzirah) returns collection', async () => {
        const { res, json } = await get('/api/v1/bodymap?source=sefer_yetzirah&region=front');

        expect(res.status).toBe(200);
        expect(json).toBeTruthy();

        expect(json.source).toBe('sefer_yetzirah');
        expect(json.region).toBe('front');
        expect(Array.isArray(json.entities)).toBe(true);
        const ids = json.entities.map((e: any) => e.id);
        expect(ids).not.toContain('head');
        expect(ids).toContain('liver');
        expect(ids).not.toContain('right_ear');
        expect(ids).not.toContain('mouth');
        expect(json.entities.every((e: any) => e.type === 'node')).toBe(true);
    });

    it('GET /api/v1/bodymap (sefer_yetzirah) subtle region returns the three region entities', async () => {
        const { res, json } = await get('/api/v1/bodymap?source=sefer_yetzirah&region=subtle');

        expect(res.status).toBe(200);
        expect(json.source).toBe('sefer_yetzirah');
        expect(json.region).toBe('subtle');
        expect(json.entities.map((e: any) => e.id)).toEqual(['head', 'diaphragm', 'torso']);
        expect(json.entities.every((e: any) => e.type === 'region' && e.view === 'subtle')).toBe(
            true
        );
    });

    it('GET /api/v1/bodymap (sefer_yetzirah) head region returns the seven doubles', async () => {
        const { res, json } = await get('/api/v1/bodymap?source=sefer_yetzirah&region=head');

        expect(res.status).toBe(200);
        expect(json.source).toBe('sefer_yetzirah');
        expect(json.region).toBe('head');
        expect(json.entities.map((e: any) => e.id)).toEqual([
            'right_ear',
            'right_eye',
            'right_nostril',
            'mouth',
            'left_ear',
            'left_eye',
            'left_nostril'
        ]);
    });

    it('GET /api/v1/bodymap (phaedrus) returns collection', async () => {
        const { res, json } = await get('/api/v1/bodymap?source=phaedrus');

        expect(res.status).toBe(200);
        expect(json).toBeTruthy();
        expect(json.source).toBe('phaedrus');
        expect(Array.isArray(json.entities)).toBe(true);
    });

    it('moves head-region nodes from front to head for every source', async () => {
        const front = await get('/api/v1/bodymap?source=phaedrus&region=front');
        expect(front.res.status).toBe(200);
        const frontIds = front.json.entities.map((e: any) => e.id);
        expect(frontIds).not.toContain('head');
        expect(frontIds).toContain('heart');
        expect(frontIds).not.toContain('eyes');
        expect(frontIds).not.toContain('brain');

        const head = await get('/api/v1/bodymap?source=phaedrus&region=head');
        expect(head.res.status).toBe(200);
        expect(head.json.region).toBe('head');
        expect(head.json.entities.map((e: any) => e.id)).toEqual(['eyes', 'brain']);
        expect(head.json.entities.every((e: any) => e.view === 'head')).toBe(true);
    });

    it('GET /api/v1/bodymap (hekhalot) returns collection', async () => {
        const { res, json } = await get('/api/v1/bodymap?source=hekhalot');

        expect(res.status).toBe(200);
        expect(json).toBeTruthy();
        expect(json.source).toBe('hekhalot');
        expect(Array.isArray(json.entities)).toBe(true);
    });

    it('GET /api/v1/bodymap/entities/:id not found => 404', async () => {
        const { res, json } = await get('/api/v1/bodymap/entities/__missing__?source=phaedrus');

        expect(res.status).toBe(404);
        expectErrorShape(json);
        expect(json.error.code).toBe('not_found');
    });

    it('GET /api/v1/bodymap/entities/:id returns entity when present (smoke)', async () => {
        // Pick a known id you have in sefer_yetzirah; liver is common in your dataset.
        const { res, json } = await get('/api/v1/bodymap/entities/liver?source=sefer_yetzirah');

        // If your dataset uses a different id, update this id.
        expect([200, 404]).toContain(res.status);

        if (res.status === 200) {
            expect(json).toBeTruthy();
            expect(json.id).toBe('liver');
            expect(json.type).toBe('node');
        }
    });

    it('region filters entities for combined front/back sources', async () => {
        const front = await get('/api/v1/bodymap?source=qigong&region=front');
        expect(front.res.status).toBe(200);
        expect(front.json.entities.every((e: any) => e.view === 'front')).toBe(true);
        const frontIds = front.json.entities.map((e: any) => e.id);
        expect(frontIds).toContain('heart');
        expect(frontIds).not.toContain('crown_vertex');

        const back = await get('/api/v1/bodymap?source=qigong&region=back');
        expect(back.res.status).toBe(200);
        expect(back.json.entities.every((e: any) => e.view === 'back')).toBe(true);
        const backIds = back.json.entities.map((e: any) => e.id);
        expect(backIds).toContain('crown_vertex');
        expect(backIds).not.toContain('heart');

        const all = await get('/api/v1/bodymap?source=qigong');
        expect(all.res.status).toBe(200);
        expect(all.json.entities.length).toBe(
            front.json.entities.length + back.json.entities.length
        );
    });
});
