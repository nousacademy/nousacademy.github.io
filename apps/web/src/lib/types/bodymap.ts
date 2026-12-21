import type { RegionKey, SourceId } from '$lib/constants/sources';

export type RegionId = RegionKey;

// Source ids are defined once in apps/shared/sources.ts and re-exported here.
export type { SourceId };

export type BodyEntityType = 'node' | 'region';

export interface BodyEntityBase {
	id: string; // canonical key used in SVG class + lookups
	type: BodyEntityType;
	tags: string[];
	title: string;
	description: string;
	view?: RegionId;
}

export interface BodyNode extends BodyEntityBase {
	type: 'node';
}

export interface BodyRegion extends BodyEntityBase {
	type: 'region';
	contains?: string[];
}

export type BodyEntity = BodyNode | BodyRegion;

export interface BodymapCollection {
	source: SourceId;
	region?: RegionId;
	font?: string;
	entities: BodyEntity[];
}
