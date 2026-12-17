import { z } from 'zod';

export const TrackEventSchema = z.object({
  event: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[a-z0-9_.-]+$/),
  path: z.string().trim().max(512).optional(),
  product_slug: z.string().trim().max(128).optional(),
  price: z.number().finite().nonnegative().optional(),
  button: z.string().trim().min(1).max(160).optional(),
  viewport_width: z.number().int().min(1).max(20000).optional(),
  referrer_host: z.string().trim().max(255).optional(),
  visitor_id: z
    .string()
    .trim()
    .min(8)
    .max(64)
    .regex(/^[A-Za-z0-9_-]+$/)
    .optional(),
  session_id: z
    .string()
    .trim()
    .min(8)
    .max(64)
    .regex(/^[A-Za-z0-9_-]+$/)
    .optional()
});

export const TrackPayloadSchema = z.union([
  TrackEventSchema,
  z.object({ events: z.array(TrackEventSchema).min(1).max(20) })
]);

export type TrackEvent = z.infer<typeof TrackEventSchema>;
