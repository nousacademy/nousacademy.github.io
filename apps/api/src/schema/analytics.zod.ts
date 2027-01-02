import { z } from "zod";
import { SourceIdSchema } from "./bodymap.zod";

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
    .optional(),
  source_id: SourceIdSchema.optional(),
  entity_id: z
    .string()
    .trim()
    .min(1)
    .max(128)
    .regex(/^[A-Za-z0-9_-]+$/)
    .optional(),
  entity_type: z.enum(["node", "region"]).optional(),
  entity_title: z.string().trim().min(1).max(200).optional(),
  utm_source: z.string().trim().max(128).optional(),
  utm_medium: z.string().trim().max(128).optional(),
  utm_campaign: z.string().trim().max(128).optional(),
  landing_page: z.string().trim().max(512).optional(),
  referrer_url: z.string().trim().max(1024).optional(),
  square_size: z.number().int().min(1).max(20).optional(),
  cube_order: z.number().int().min(1).max(20).optional(),
  scroll_depth: z.number().int().min(0).max(100).optional(),
  email: z.string().trim().email().max(320).optional(),
  chart_type: z.enum(["thema_mundi", "birth"]).optional(),
  chart_summary: z.string().trim().max(4000).optional(),
  birth_date: z.string().trim().max(32).optional(),
  birth_time: z.string().trim().max(32).optional(),
  birth_place: z.string().trim().max(240).optional(),
  birth_lat: z.number().finite().min(-90).max(90).optional(),
  birth_lon: z.number().finite().min(-180).max(180).optional(),
  birth_tz: z.string().trim().max(64).optional(),
  view_id: z
    .string()
    .trim()
    .min(8)
    .max(64)
    .regex(/^[A-Za-z0-9_-]+$/)
    .optional(),
  open_ms: z.number().int().min(0).max(2_592_000_000).optional(),
  visible_ms: z.number().int().min(0).max(2_592_000_000).optional(),
  active_ms: z.number().int().min(0).max(2_592_000_000).optional(),
  internal: z.boolean().optional(),
});

export const TrackPayloadSchema = z.union([
  TrackEventSchema,
  z.object({ events: z.array(TrackEventSchema).min(1).max(20) }),
]);

export type TrackEvent = z.infer<typeof TrackEventSchema>;
