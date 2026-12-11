/**
 * Re-export of the shared source registry (apps/shared/sources.ts).
 * The web uses this for its SourceId type and as the offline dropdown seed;
 * it is refreshed from GET /api/v1/sources at runtime.
 */
export * from '../../../../shared/sources';
