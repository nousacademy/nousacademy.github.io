/**
 * The source registry now lives in the shared module so both apps define
 * datasets in exactly one place: apps/shared/sources.ts
 *
 * This file stays as the stable import path inside the API.
 */
export * from '../../../shared/sources';
