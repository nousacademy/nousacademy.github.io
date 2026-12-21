import { z } from 'zod';
import { REGION_KEYS, SOURCE_IDS, type RegionKey, type SourceId } from '../sources/constants';

export const SourceIdSchema = z.enum([...SOURCE_IDS] as [SourceId, ...SourceId[]]);
export type { SourceId };

export const RegionIdSchema = z.enum([...REGION_KEYS] as [RegionKey, ...RegionKey[]]);
export type RegionId = z.infer<typeof RegionIdSchema>;

const BaseEntitySchema = z.object({
    /**
        Canonical id (also SVG hook)
    */
    id: z.string().min(1),
    tags: z.array(z.string()).default([]),
    title: z.string(),
    description: z.string(),
    /**
     * Which view the entity belongs to. Set automatically when a source
     * combines datasets; omitted for single-view datasets.
     */
    view: RegionIdSchema.optional()
});

export const BodyNodeSchema = BaseEntitySchema.extend({
    type: z.literal('node')
});

export const BodyRegionSchema = BaseEntitySchema.extend({
    type: z.literal('region'),
    /** Optional; subtle-body regions do not define child references. */
    contains: z.array(z.string()).optional()
});

export const BodyEntitySchema = z.discriminatedUnion('type', [
    BodyNodeSchema,
    BodyRegionSchema
]);
export type BodyEntity = z.infer<typeof BodyEntitySchema>;

export const BodymapCollectionSchema = z.object({
    source: SourceIdSchema,
    region: RegionIdSchema.optional(),
    font: z.string().optional(),
    entities: z.array(BodyEntitySchema)
});
export type BodymapCollection = z.infer<typeof BodymapCollectionSchema>;
